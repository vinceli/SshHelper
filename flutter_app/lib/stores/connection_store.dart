import 'package:flutter/foundation.dart';
import '../models/ssh_connection.dart';
import '../services/database_service.dart';
import '../services/secure_storage_service.dart';

class ConnectionStore with ChangeNotifier {
  final DatabaseService _db = DatabaseService();
  final SecureStorageService _secure = SecureStorageService();

  List<SshConnection> _connections = [];
  SshConnection? _activeConnection;

  List<SshConnection> get connections => _connections;
  SshConnection? get activeConnection => _activeConnection;

  Future<void> loadConnections() async {
    _connections = await _db.getConnections();
    notifyListeners();
  }

  Future<void> addConnection(SshConnection connection, {String? password}) async {
    await _db.insertConnection(connection);
    if (password != null) {
      await _secure.savePassword(connection.id, password);
    }
    await loadConnections();
  }

  Future<void> deleteConnection(String id) async {
    await _db.deleteConnection(id);
    await _secure.deleteCredentials(id);
    await loadConnections();
  }

  void setActiveConnection(SshConnection? connection) {
    _activeConnection = connection;
    notifyListeners();
  }
}
