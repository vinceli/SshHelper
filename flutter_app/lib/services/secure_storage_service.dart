import 'package:flutter_secure_storage/flutter_secure_storage.dart';

class SecureStorageService {
  static final SecureStorageService _instance = SecureStorageService._internal();
  final FlutterSecureStorage _storage = const FlutterSecureStorage();

  factory SecureStorageService() => _instance;

  SecureStorageService._internal();

  Future<void> savePassword(String connectionId, String password) async {
    await _storage.write(key: 'pass_$connectionId', value: password);
  }

  Future<String?> getPassword(String connectionId) async {
    return await _storage.read(key: 'pass_$connectionId');
  }

  Future<void> savePassphrase(String connectionId, String passphrase) async {
    await _storage.write(key: 'phrase_$connectionId', value: passphrase);
  }

  Future<String?> getPassphrase(String connectionId) async {
    return await _storage.read(key: 'phrase_$connectionId');
  }

  Future<void> deleteCredentials(String connectionId) async {
    await _storage.delete(key: 'pass_$connectionId');
    await _storage.delete(key: 'phrase_$connectionId');
  }
}
