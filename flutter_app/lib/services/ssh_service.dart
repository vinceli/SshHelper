import 'dart:async';
import 'dart:convert';
import 'dart:typed_data';
import 'package:dartssh2/dartssh2.dart';
import 'package:flutter/foundation.dart';
import '../models/ssh_connection.dart';
import '../models/command.dart';

class SshService with ChangeNotifier {
  SSHClient? _client;
  SSHSession? _session;
  final StreamController<String> _outputController = StreamController<String>.broadcast();

  Stream<String> get output => _outputController.stream;
  bool get isConnected => _client != null;

  Future<void> connect(SshConnection connection, {String? password}) async {
    try {
      final socket = await SSHSocket.connect(connection.host, connection.port);
      
      _client = SSHClient(
        socket,
        username: connection.username,
        onPasswordRequest: () => password,
      );

      _session = await _client!.shell();
      
      _session!.stdout.listen((Uint8List data) {
        _outputController.add(utf8.decode(data));
      });

      _session!.stderr.listen((Uint8List data) {
        _outputController.add(utf8.decode(data));
      });

      notifyListeners();
    } catch (e) {
      _outputController.add('\nError: $e\n');
      rethrow;
    }
  }

  void write(String data) {
    _session?.write(utf8.encode(data) as Uint8List);
  }

  Future<void> executeMacro(List<MacroStep> steps) async {
    for (var step in steps) {
      write('${step.command}\n');
      await Future.delayed(Duration(milliseconds: step.delayAfterMs));
    }
  }

  Future<void> disconnect() async {
    _session?.close();
    _client?.close();
    _session = null;
    _client = null;
    notifyListeners();
  }

  @override
  void dispose() {
    _outputController.close();
    super.dispose();
  }
}
