//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import * as $examples from "./examples.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Model extends $CustomType {
  constructor(source, code_open, library, current, shape, speed, error) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.library = library;
    this.current = current;
    this.shape = shape;
    this.speed = speed;
    this.error = error;
  }
}
export const Model$Model = (source, code_open, library, current, shape, speed, error) =>
  new Model(source, code_open, library, current, shape, speed, error);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$library = (value) => value.library;
export const Model$Model$2 = (value) => value.library;
export const Model$Model$current = (value) => value.current;
export const Model$Model$3 = (value) => value.current;
export const Model$Model$shape = (value) => value.shape;
export const Model$Model$4 = (value) => value.shape;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$5 = (value) => value.speed;
export const Model$Model$error = (value) => value.error;
export const Model$Model$6 = (value) => value.error;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class SetShape extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShape = ($0) => new SetShape($0);
export const Msg$isSetShape = (value) => value instanceof SetShape;
export const Msg$SetShape$0 = (value) => value[0];

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class Choose extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$Choose = ($0) => new Choose($0);
export const Msg$isChoose = (value) => value instanceof Choose;
export const Msg$Choose$0 = (value) => value[0];

const record_sep = "\u{1E}";

const field_sep = "\u{1F}";

const storage_key = "animator-library";

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://anthonyolakangil.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function encode(library, current) {
  let entries = $list.map(library, (e) => { return (e[0] + field_sep) + e[1]; });
  return $string.join(listPrepend(current, entries), record_sep);
}

function decode(text) {
  let $ = $string.split(text, record_sep);
  if ($ instanceof $Empty) {
    return new Error(undefined);
  } else {
    let current = $.head;
    let entries = $.tail;
    let library = $list.filter_map(
      entries,
      (entry) => { return $string.split_once(entry, field_sep); },
    );
    if (library instanceof $Empty) {
      return new Error(undefined);
    } else {
      let first = library.head[0];
      let $1 = $list.key_find(library, current);
      if ($1 instanceof Ok) {
        return new Ok([library, current]);
      } else {
        return new Ok([library, first]);
      }
    }
  }
}

function load() {
  let fallback = [
    $examples.all,
    (() => {
      let $ = $examples.all;
      if ($ instanceof $Empty) {
        return "";
      } else {
        let name = $.head[0];
        return name;
      }
    })(),
  ];
  let $ = $data.storage_get(storage_key);
  if ($ instanceof Ok) {
    let text = $[0];
    return $result.unwrap(decode(text), fallback);
  } else {
    return fallback;
  }
}

function save_effect(model) {
  return $effect.from(
    (_) => {
      return $data.storage_set(
        storage_key,
        encode(model.library, model.current),
      );
    },
  );
}

function run_source(shape_slider, source) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let _pipe = $drawing.try_draw(shape_slider, program);
    return $result.map_error(_pipe, $errors.error_message);
  } else {
    return $;
  }
}

function evaluate(model) {
  let $ = run_source(model.shape, model.source);
  if ($ instanceof Ok) {
    let paths = $[0];
    let render_paths = $list.map(
      paths,
      (path) => { return $render.render_path(path, "#e8d8b0"); },
    );
    return [
      new Model(
        model.source,
        model.code_open,
        model.library,
        model.current,
        model.shape,
        model.speed,
        "",
      ),
      $effect.from(
        (_) => {
          $render.set_drawing(render_paths);
          return $render.reset_clock();
        },
      ),
    ];
  } else {
    let msg = $[0];
    return [
      new Model(
        model.source,
        model.code_open,
        model.library,
        model.current,
        model.shape,
        model.speed,
        msg,
      ),
      $effect.from((_) => { return $render.set_drawing($List$Empty$const); }),
    ];
  }
}

export function init(_) {
  let $ = load();
  let library = $[0];
  let current = $[1];
  let source = $result.unwrap($list.key_find(library, current), default_code);
  let model = new Model(source, true, library, current, 10, 1.0, "");
  let $1 = evaluate(model);
  let model$1 = $1[0];
  let draw_effect = $1[1];
  return [
    model$1,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(draw_effect, $List$Empty$const),
      ),
    ),
  ];
}

function parse_number(s) {
  let $ = $float.parse(s);
  if ($ instanceof Ok) {
    return $;
  } else {
    return $result.map($int.parse(s), $int.to_float);
  }
}

function open(model, name) {
  let $ = $list.key_find(model.library, name);
  if ($ instanceof Ok) {
    let source = $[0];
    let model$1 = new Model(
      source,
      model.code_open,
      model.library,
      name,
      model.shape,
      model.speed,
      model.error,
    );
    let $1 = evaluate(model$1);
    let model$2 = $1[0];
    let draw_effect = $1[1];
    return [
      model$2,
      $effect.batch(
        listPrepend(
          $editor.mount(source, (var0) => { return new SetCode(var0); }),
          listPrepend(
            save_effect(model$2),
            listPrepend(draw_effect, $List$Empty$const),
          ),
        ),
      ),
    ];
  } else {
    return [model, $effect.none()];
  }
}

function new_drawing(model) {
  let $ = $data.prompt_drawing_name();
  if ($ === "") {
    return [model, $effect.none()];
  } else {
    let name = $;
    let $1 = $list.key_find(model.library, name);
    if ($1 instanceof Ok) {
      return open(model, name);
    } else {
      return open(
        new Model(
          model.source,
          model.code_open,
          $list.append(
            model.library,
            listPrepend([name, default_code], $List$Empty$const),
          ),
          model.current,
          model.shape,
          model.speed,
          model.error,
        ),
        name,
      );
    }
  }
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let library = $list.map(
      model.library,
      (entry) => {
        let $ = entry[0] === model.current;
        if ($) {
          return [entry[0], text];
        } else {
          return entry;
        }
      },
    );
    let $ = evaluate(
      new Model(
        text,
        model.code_open,
        library,
        model.current,
        model.shape,
        model.speed,
        model.error,
      ),
    );
    let model$1 = $[0];
    let draw_effect = $[1];
    return [
      model$1,
      $effect.batch(
        listPrepend(
          save_effect(model$1),
          listPrepend(draw_effect, $List$Empty$const),
        ),
      ),
    ];
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.library,
        model.current,
        model.shape,
        model.speed,
        model.error,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof SetShape) {
    let text = msg[0];
    let $ = $int.parse(text);
    if ($ instanceof Ok) {
      let n = $[0];
      return evaluate(
        new Model(
          model.source,
          model.code_open,
          model.library,
          model.current,
          n,
          model.speed,
          model.error,
        ),
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetSpeed) {
    let text = msg[0];
    let $ = parse_number(text);
    if ($ instanceof Ok) {
      let rate = $[0];
      return [
        new Model(
          model.source,
          model.code_open,
          model.library,
          model.current,
          model.shape,
          rate,
          model.error,
        ),
        $effect.from((_) => { return $render.set_speed(rate); }),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else {
    let $ = msg[0];
    if ($ === "") {
      return new_drawing(model);
    } else {
      let name = $;
      return open(model, name);
    }
  }
}

function view_select(model) {
  let options = $list.map(
    model.library,
    (entry) => {
      return $html.option(
        listPrepend(
          $attr.value(entry[0]),
          listPrepend(
            $attr.selected(entry[0] === model.current),
            $List$Empty$const,
          ),
        ),
        entry[0],
      );
    },
  );
  return $html.select(
    listPrepend(
      $attr.attribute("data-test-id", "drawing-select"),
      listPrepend(
        $event.on_change((var0) => { return new Choose(var0); }),
        $List$Empty$const,
      ),
    ),
    $list.append(
      options,
      listPrepend(
        $html.option(
          listPrepend($attr.value(""), $List$Empty$const),
          "+ New drawing...",
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_controls(model) {
  return $html.div(
    listPrepend(
      $attr.attribute(
        "style",
        "position:absolute;bottom:12px;left:12px;right:12px;z-index:10;display:flex;gap:16px;align-items:center;",
      ),
      $List$Empty$const,
    ),
    listPrepend(
      view_select(model),
      listPrepend(
        $html.label(
          $List$Empty$const,
          listPrepend(
            $html.text("Shape "),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.attribute("data-test-id", "shape-slider"),
                    listPrepend(
                      $attr.min("0"),
                      listPrepend(
                        $attr.max("100"),
                        listPrepend(
                          $attr.value($int.to_string(model.shape)),
                          listPrepend(
                            $event.on_input(
                              (var0) => { return new SetShape(var0); },
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
        listPrepend(
          $html.label(
            $List$Empty$const,
            listPrepend(
              $html.text("Speed "),
              listPrepend(
                $html.input(
                  listPrepend(
                    $attr.type_("range"),
                    listPrepend(
                      $attr.attribute("data-test-id", "speed-slider"),
                      listPrepend(
                        $attr.min("-3"),
                        listPrepend(
                          $attr.max("3"),
                          listPrepend(
                            $attr.attribute("step", "0.1"),
                            listPrepend(
                              $attr.value($float.to_string(model.speed)),
                              listPrepend(
                                $event.on_input(
                                  (var0) => { return new SetSpeed(var0); },
                                ),
                                $List$Empty$const,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                $List$Empty$const,
              ),
            ),
          ),
          $List$Empty$const,
        ),
      ),
    ),
  );
}

function view_error(model) {
  let $ = model.error;
  if ($ === "") {
    return $element.none();
  } else {
    let message = $;
    return $html.pre(
      listPrepend(
        $attr.class$("output"),
        listPrepend(
          $attr.attribute("style", "position:absolute;top:0;left:0;right:0;"),
          $List$Empty$const,
        ),
      ),
      listPrepend($html.text(message), $List$Empty$const),
    );
  }
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        $html.canvas(
          listPrepend(
            $attr.id("animation-canvas"),
            listPrepend($attr.class$("canvas"), $List$Empty$const),
          ),
        ),
        listPrepend(
          view_error(model),
          listPrepend(view_controls(model), $List$Empty$const),
        ),
      ),
    ),
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend($editor.view_panel(Msg$ToggleCode$const), $List$Empty$const),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      379,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 11537,
        end: 11586,
        pattern_start: 11548,
        pattern_end: 11553
      }
    )
  }
  return undefined;
}
