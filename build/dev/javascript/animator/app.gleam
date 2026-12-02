//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import examples
import gleam/float
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = "https://anthonyolakangil.github.io/animator/"

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

// The whole library is stored as one plain-text string under this key.
const storage_key = "animator-library"

const record_sep = "\u{1E}"

const field_sep = "\u{1F}"

// ── Storage ────────────────────────────────────────────────────────────────────

fn encode(library: List(#(String, String)), current: String) -> String {
  let entries = list.map(library, fn(e) { e.0 <> field_sep <> e.1 })
  string.join([current, ..entries], record_sep)
}

fn decode(text: String) -> Result(#(List(#(String, String)), String), Nil) {
  case string.split(text, record_sep) {
    [current, ..entries] -> {
      let library =
        list.filter_map(entries, fn(entry) { string.split_once(entry, field_sep) })
      case library {
        [] -> Error(Nil)
        [#(first, _), ..] ->
          case list.key_find(library, current) {
            Ok(_) -> Ok(#(library, current))
            Error(_) -> Ok(#(library, first))
          }
      }
    }
    [] -> Error(Nil)
  }
}

fn load() -> #(List(#(String, String)), String) {
  let fallback = #(examples.all, case examples.all {
    [#(name, _), ..] -> name
    [] -> ""
  })
  case data.storage_get(storage_key) {
    Ok(text) -> result.unwrap(decode(text), fallback)
    Error(_) -> fallback
  }
}

fn save_effect(model: Model) -> Effect(Msg) {
  effect.from(fn(_) {
    data.storage_set(storage_key, encode(model.library, model.current))
  })
}

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // Saved drawings as #(name, source).
    library: List(#(String, String)),
    // Name of the open drawing.
    current: String,
    shape: Int,
    speed: Float,
    // Empty when the code runs fine.
    error: String,
  )
}

pub type Msg {
  SetCode(String)

  // Layout controls
  ToggleCode

  // Control panel and drawing library
  SetShape(String)
  SetSpeed(String)
  Choose(String)
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let #(library, current) = load()
  let source = result.unwrap(list.key_find(library, current), default_code)
  let model =
    Model(
      source: source,
      code_open: True,
      library: library,
      current: current,
      shape: 10,
      speed: 1.0,
      error: "",
    )
  let #(model, draw_effect) = evaluate(model)
  #(model, effect.batch([editor.mount(source, SetCode), draw_effect]))
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the rendered paths on success, or a human-readable message on failure.
fn run_source(shape_slider: Int, source: String) -> Result(List(Path), String) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(msg)
    Ok(program) ->
      drawing.try_draw(shape_slider, program)
      // Convert Error(EvalError) to Error(String) with a useful error message.
      |> result.map_error(errors.error_message)
  }
}

// Run the current source and redraw from the start. If it fails, draw nothing
// and keep the error message to show.
fn evaluate(model: Model) -> #(Model, Effect(Msg)) {
  case run_source(model.shape, model.source) {
    Ok(paths) -> {
      let render_paths =
        list.map(paths, fn(path) { render.render_path(path, "#e8d8b0") })
      #(
        Model(..model, error: ""),
        effect.from(fn(_) {
          render.set_drawing(render_paths)
          render.reset_clock()
        }),
      )
    }
    Error(msg) -> #(
      Model(..model, error: msg),
      effect.from(fn(_) { render.set_drawing([]) }),
    )
  }
}

fn parse_number(s: String) -> Result(Float, Nil) {
  case float.parse(s) {
    Ok(f) -> Ok(f)
    Error(_) -> result.map(int.parse(s), int.to_float)
  }
}

// Make name the open drawing: show its code in the editor, save, and draw it.
fn open(model: Model, name: String) -> #(Model, Effect(Msg)) {
  case list.key_find(model.library, name) {
    Error(_) -> #(model, effect.none())
    Ok(source) -> {
      let model = Model(..model, current: name, source: source)
      let #(model, draw_effect) = evaluate(model)
      #(
        model,
        effect.batch([
          editor.mount(source, SetCode),
          save_effect(model),
          draw_effect,
        ]),
      )
    }
  }
}

fn new_drawing(model: Model) -> #(Model, Effect(Msg)) {
  case data.prompt_drawing_name() {
    "" -> #(model, effect.none())
    name ->
      case list.key_find(model.library, name) {
        Ok(_) -> open(model, name)
        Error(_) ->
          open(
            Model(
              ..model,
              library: list.append(model.library, [#(name, default_code)]),
            ),
            name,
          )
      }
  }
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // After each keystroke in the editor, save the code into the open drawing
    // and evaluate it.
    SetCode(text) -> {
      let library =
        list.map(model.library, fn(entry) {
          case entry.0 == model.current {
            True -> #(entry.0, text)
            False -> entry
          }
        })
      let #(model, draw_effect) =
        evaluate(Model(..model, source: text, library: library))
      #(model, effect.batch([save_effect(model), draw_effect]))
    }

    SetShape(text) ->
      case int.parse(text) {
        Ok(n) -> evaluate(Model(..model, shape: n))
        Error(_) -> #(model, effect.none())
      }

    SetSpeed(text) ->
      case parse_number(text) {
        Ok(rate) -> #(
          Model(..model, speed: rate),
          effect.from(fn(_) { render.set_speed(rate) }),
        )
        Error(_) -> #(model, effect.none())
      }

    Choose("") -> new_drawing(model)
    Choose(name) -> open(model, name)
  }
}

// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    view_error(model),
    view_controls(model),
  ])
}

// The error message, shown only when the code fails.
fn view_error(model: Model) -> Element(Msg) {
  case model.error {
    "" -> element.none()
    message ->
      html.pre(
        [
          attr.class("output"),
          attr.attribute("style", "position:absolute;top:0;left:0;right:0;"),
        ],
        [html.text(message)],
      )
  }
}

// The drawing menu and the two sliders, along the bottom of the right pane.
fn view_controls(model: Model) -> Element(Msg) {
  html.div(
    [
      attr.attribute(
        "style",
        "position:absolute;bottom:12px;left:12px;right:12px;z-index:10;display:flex;gap:16px;align-items:center;",
      ),
    ],
    [
      view_select(model),
      html.label([], [
        html.text("Shape "),
        html.input([
          attr.type_("range"),
          attr.attribute("data-test-id", "shape-slider"),
          attr.min("0"),
          attr.max("100"),
          attr.value(int.to_string(model.shape)),
          event.on_input(SetShape),
        ]),
      ]),
      html.label([], [
        html.text("Speed "),
        html.input([
          attr.type_("range"),
          attr.attribute("data-test-id", "speed-slider"),
          attr.min("-3"),
          attr.max("3"),
          attr.attribute("step", "0.1"),
          attr.value(float.to_string(model.speed)),
          event.on_input(SetSpeed),
        ]),
      ]),
    ],
  )
}

// One option per saved drawing, then an option to create a new one.
fn view_select(model: Model) -> Element(Msg) {
  let options =
    list.map(model.library, fn(entry) {
      html.option(
        [attr.value(entry.0), attr.selected(entry.0 == model.current)],
        entry.0,
      )
    })
  html.select(
    [
      attr.attribute("data-test-id", "drawing-select"),
      event.on_change(Choose),
    ],
    list.append(options, [html.option([attr.value("")], "+ New drawing...")]),
  )
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}