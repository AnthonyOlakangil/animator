//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  fan(30, Point(-200, -200))
}

fn fan(n: Int, start: Point) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]
    False -> []
  }
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
    #(
    "season_tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  grow(Point(0, 450), 270, 170, 0, depth_for(shape_slider), shape_slider)
}

fn grow(p: Point, angle: Int, len: Int, level: Int, depth: Int, season: Int) -> List(Path) {
  case level == depth {
    True -> leaf(p, depth, season)
    False -> {
      let q = Point(p.x + len * cos(angle) / 1000, p.y + len * sin(angle) / 1000)
      let lean = angle + 3 + sin(q.x) * 4 / 1000
      let next = len * 75 / 100
      let color = ColorLine(p, q, branch_hue(season), branch_light(season))
      [
        Path(color, level * 6, level * 6 + 6, depth - level),
        ..list.append(
          grow(q, lean - 28, next, level + 1, depth, season),
          grow(q, lean + 28, next, level + 1, depth, season),
        )
      ]
    }
  }
}

fn depth_for(season: Int) -> Int {
  case season > 85 {
    True -> 6
    False -> {
      case season > 60 {
        True -> 7
        False -> 8
      }
    }
  }
}

fn branch_hue(season: Int) -> Int {
  case season > 85 {
    True -> 200
    False -> 28
  }
}

fn branch_light(season: Int) -> Int {
  case season > 85 {
    True -> 85
    False -> {
      case season > 70 {
        True -> 40 + { season - 70 } * 2
        False -> 40
      }
    }
  }
}

fn leaf(p: Point, depth: Int, season: Int) -> List(Path) {
  case season > 85 {
    True -> []
    False -> [Path(Leaf(p, leaf_hue(season)), depth * 6, depth * 6 + 4, leaf_size(season))]
  }
}

fn leaf_hue(season: Int) -> Int {
  case season < 40 {
    True -> 110
    False -> 110 - { season - 40 } * 2
  }
}

fn leaf_size(season: Int) -> Int {
  case season < 20 {
    True -> 3 + season / 5
    False -> 8
  }
}
",
  ),
]
