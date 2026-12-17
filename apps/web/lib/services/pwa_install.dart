import 'dart:async';
import 'dart:js_interop';

import 'package:flutter/foundation.dart';
import 'package:web/web.dart' as web;

/// Ponte JS definida em `web/index.html` (`window.__lumiPwa`).
extension type _LumiPwaJs(JSObject _) implements JSObject {
  external bool canInstall();
  external bool isStandalone();
  external bool isIos();
  external JSPromise<JSAny?> promptInstall();
}

@JS('__lumiPwa')
external _LumiPwaJs get _lumiPwa;

enum PwaInstallAvailability {
  /// Já está a correr como app instalada.
  installed,
  /// Browser pode mostrar o prompt nativo (Chrome/Edge).
  promptable,
  /// iPhone/iPad — instruções manuais (Partilhar → Ecrã inicial).
  iosManual,
  /// Desktop/outros — instruções manuais (menu do browser).
  manual,
}

class PwaInstall {
  PwaInstall._();

  static bool get _supported => kIsWeb;

  static PwaInstallAvailability get availability {
    if (!_supported) return PwaInstallAvailability.manual;
    try {
      if (_lumiPwa.isStandalone()) {
        return PwaInstallAvailability.installed;
      }
      if (_lumiPwa.canInstall()) {
        return PwaInstallAvailability.promptable;
      }
      if (_lumiPwa.isIos()) {
        return PwaInstallAvailability.iosManual;
      }
    } catch (_) {
      // Bridge ainda não disponível
    }
    return PwaInstallAvailability.manual;
  }

  static Future<bool> promptNativeInstall() async {
    if (!_supported) return false;
    try {
      final result = await _lumiPwa.promptInstall().toDart;
      if (result == null) return false;
      final map = result.dartify();
      if (map is Map && map['ok'] == true) return true;
    } catch (_) {}
    return false;
  }

  static Stream<void> get onChanged {
    if (!_supported) return const Stream.empty();
    late final StreamController<void> controller;
    late final JSFunction listener;
    controller = StreamController<void>.broadcast(
      onListen: () {
        listener = ((web.Event _) {
          controller.add(null);
        }).toJS;
        web.window.addEventListener('lumi-pwa-changed', listener);
      },
      onCancel: () {
        web.window.removeEventListener('lumi-pwa-changed', listener);
      },
    );
    return controller.stream;
  }
}
