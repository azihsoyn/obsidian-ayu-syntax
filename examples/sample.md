# Ayu in a note

A note to check the plugin with: each block below is Ayu, from the language's tour
and examples. Open it in the editor and in reading view.

## Contracts

```ayu
fn clamp(x: Int, lo: Int, hi: Int) -> Int
  requires lo <= hi
  ensures lo <= result && result <= hi
{
  if x < lo {
    return lo
  }
  if x > hi { hi } else { x }
}

fn average(total: Int, count: Int where count > 0) -> Int = total / count

fn sum_to(n: Int where n >= 0 && n <= 1000000) -> Int
  ensures result == n * (n + 1) / 2
{
  var i = 0
  var s = 0
  while i < n
    invariant 0 <= i && i <= n
    invariant s == i * (i + 1) / 2
    decreases n - i
  {
    i = i + 1
    s = s + i
  }
  s
}
```

## Types and matching

```ayu
struct Point {
  x: Int
  y: Int
}

enum Shape {
  Circle(center: Point, r: Int)
  Rect(top_left: Point, w: Int, h: Int)
  Empty
}

// Integer approximation of pi * r^2.
fn area(s: Shape) -> Int =
  match s {
    Circle(center: _, r) => 314 * r * r / 100
    Rect(top_left: _, w, h) if w == h => w * w
    Rect(top_left: _, w, h) => w * h
    Empty => 0
  }
```

## Strings, characters and holes

```ayu run
fn abs(x: Int) -> Int where result >= 0
{
  if x < 0 { ?negate } else { x }
}

pub fn main() with Stdio {
  let name = "鮎"
  let first = 'a'
  let ok = true
  print("abs(3) = ${abs(3)}, ${name}, ${first}, ${ok}, 3.14")
}
```

## Tasks and channels

```ayu
fn produce(out: Chan[Int], n: Int) -> Result[(), String] with Spawn {
  for i in 1..=n {
    out.send(i * i)?
  }
  out.close()
  Ok(())
}
```

## Not Ayu

These two blocks are left to Obsidian:

```rust
fn main() { println!("not Ayu"); }
```

~~~text
fn clamp(x: Int) -> Int
~~~
