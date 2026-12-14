// The timetable sets the destination. Keep avoidance offsets between frames,
// independent of which way the lens faces and which model represents a person.
const cell = 2.25
const bucket = (x, z) => Math.floor(x / cell) + 2048 * Math.floor(z / cell)
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export function pedestrians(m) {
  let previous
  const grid = new Map(),
    pairs = []
  return function step(list, hero, dt, epoch, room = null) {
    grid.clear()
    pairs.length = 0
    const reset = previous !== epoch
    previous = epoch
    const decay = Math.exp(-dt * 2.35)
    for (const a of list) {
      const target = room ? a.task.p : a.p
      let x = target[0],
        z = target[1]
      const walking = room ? a.task.moving : a.walking
      if (!room && a.threshold < 1) {
        // Cross the strip between the navigable lane and the actual door.
        const depth =
          (1 - a.threshold) *
          Math.max(0, Math.hypot(a.house.x - a.home[0], a.house.z - a.home[1]) - a.house.d / 2 + 0.18)
        x -= a.house.v[0] * depth
        z -= a.house.v[1] * depth
      }
      const angle = room ? Math.atan2(a.task.focus[0] - x, a.task.focus[1] - z) : a.facing
      const fresh = reset || !a.draw || !a.aim || Math.hypot(x - a.aim[0], z - a.aim[1]) > 2
      a.spawned = fresh
      const k = fresh ? 0 : decay
      a.old = a.draw
      a.draw = fresh ? [x, z] : [x + (a.draw[0] - a.aim[0]) * k, z + (a.draw[1] - a.aim[1]) * k]
      if (a.recoil > 0 && !fresh) {
        const s = Math.min(0.09, dt * 3.6) * a.yieldSide * a.recoil
        a.draw[0] += s * Math.cos(a.yieldAngle)
        a.draw[1] -= s * Math.sin(a.yieldAngle)
      }
      if (room && !room.free(a.draw)) a.draw = room.constrain(a.draw)
      a.aim = [x, z]
      a.heading = fresh ? angle : a.heading + turn(angle - a.heading) * (1 - Math.exp(-dt * 8))
      a.vx = walking ? Math.sin(angle) * a.pace : 0
      a.vz = walking ? Math.cos(angle) * a.pace : 0
      a.weight = walking ? 0.71 : 0.29
      a.moving = walking
      const key = bucket(...a.draw)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const near = grid.get(key + i + j * 2048)
          if (!near) continue
          for (const b of near) {
            const dx = a.draw[0] - b.draw[0],
              dz = a.draw[1] - b.draw[1]
            if (dx * dx + dz * dz > 4.84) continue
            pairs.push(a, b)
            const vx = a.vx - b.vx,
              vz = a.vz - b.vz
            const approaching = -(dx * vx + dz * vz)
            if (approaching <= 0) continue
            const t = Math.min(0.58, approaching / (vx * vx + vz * vz + 0.001))
            const gap = Math.hypot(dx + vx * t, dz + vz * t)
            if (gap < 1.13) {
              // Walkers on a collision course each sidestep to their right.
              const s = dt * (1.13 - gap) * 0.64
              a.draw[0] -= a.vz * s
              a.draw[1] += a.vx * s
              b.draw[0] -= b.vz * s
              b.draw[1] += b.vx * s
            }
          }
        }
      if (!grid.has(key)) grid.set(key, [])
      grid.get(key).push(a)
    }
    function push(a, b, min) {
      const p = a.draw,
        q = b ? b.draw : hero
      let x = p[0] - q[0],
        z = p[1] - q[1],
        r = x * x + z * z
      if (r >= min * min) return
      let d = Math.sqrt(r)
      if (d < 0.0001) {
        x = Math.cos(a.index)
        z = Math.sin(a.index)
        d = 1
        r = 0
      }
      const s = (min - (r ? d : 0)) / d
      const k = b ? a.weight / (a.weight + b.weight) : 1
      p[0] += x * s * k
      p[1] += z * s * k
      a.dirty = true
      if (b) {
        q[0] -= x * s * (1 - k)
        q[1] -= z * s * (1 - k)
        b.dirty = true
      }
    }
    for (let pass = 0; pass < (reset ? 8 : 4); pass++) {
      for (let i = 0; i < pairs.length; i += 2) push(pairs[i], pairs[i + 1], 0.92)
      for (const a of list) {
        push(a, null, 1.06)
        if (a.dirty || pass === 0) {
          if (room) a.draw = room.constrain(a.draw)
          else if (a.threshold === 1) a.draw = m.constrain(a.draw)
          a.dirty = false
        }
      }
    }
    for (const a of list) {
      if (!a.spawned && dt > 0) {
        const step = Math.hypot(a.draw[0] - a.old[0], a.draw[1] - a.old[1])
        if (step > dt * 0.52) a.moving = true
        // A new arrival may need to yield to someone leaving the same door.
        if (step > dt * 3.9 && Math.hypot(a.old[0] - hero[0], a.old[1] - hero[1]) > 1.04) {
          const q = a.old.map((v, k) => v + (a.draw[k] - v) * ((dt * 3.9) / step))
          a.draw = room ? room.constrain(q) : a.threshold === 1 ? m.constrain(q) : q
        }
      }
      // Keep the animation phase tied to actual distance during avoidance.
      if (a.stride == null) a.stride = a.index * 3.13
      if (a.moving && !a.spawned && dt > 0) {
        const travel = Math.hypot(a.draw[0] - a.old[0], a.draw[1] - a.old[1])
        a.stride += Math.min(travel, dt * 2.54) * 5.24
      }
    }
  }
}
