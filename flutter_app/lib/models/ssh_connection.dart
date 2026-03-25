enum AuthMethod { password, key, keyWithPassphrase }

class SshConnection {
  final String id;
  final String name;
  final String host;
  final int port;
  final String username;
  final AuthMethod authMethod;
  final String? encryptedPassword;
  final String? keyPath;
  final String? encryptedPassphrase;
  final bool isFavorite;
  final List<String> tags;
  final int keepAliveInterval;
  final int connectionTimeout;
  final DateTime createdAt;
  final DateTime updatedAt;
  final DateTime? lastConnectedAt;

  SshConnection({
    required this.id,
    required this.name,
    required this.host,
    this.port = 22,
    required this.username,
    this.authMethod = AuthMethod.password,
    this.encryptedPassword,
    this.keyPath,
    this.encryptedPassphrase,
    this.isFavorite = false,
    this.tags = const [],
    this.keepAliveInterval = 60,
    this.connectionTimeout = 30,
    DateTime? createdAt,
    DateTime? updatedAt,
    this.lastConnectedAt,
  })  : createdAt = createdAt ?? DateTime.now(),
        updatedAt = updatedAt ?? DateTime.now();

  SshConnection copyWith({
    String? name,
    String? host,
    int? port,
    String? username,
    AuthMethod? authMethod,
    String? encryptedPassword,
    String? keyPath,
    String? encryptedPassphrase,
    bool? isFavorite,
    List<String>? tags,
    int? keepAliveInterval,
    int? connectionTimeout,
    DateTime? lastConnectedAt,
  }) {
    return SshConnection(
      id: id,
      name: name ?? this.name,
      host: host ?? this.host,
      port: port ?? this.port,
      username: username ?? this.username,
      authMethod: authMethod ?? this.authMethod,
      encryptedPassword: encryptedPassword ?? this.encryptedPassword,
      keyPath: keyPath ?? this.keyPath,
      encryptedPassphrase: encryptedPassphrase ?? this.encryptedPassphrase,
      isFavorite: isFavorite ?? this.isFavorite,
      tags: tags ?? this.tags,
      keepAliveInterval: keepAliveInterval ?? this.keepAliveInterval,
      connectionTimeout: connectionTimeout ?? this.connectionTimeout,
      createdAt: createdAt,
      updatedAt: DateTime.now(),
      lastConnectedAt: lastConnectedAt ?? this.lastConnectedAt,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'id': id,
      'name': name,
      'host': host,
      'port': port,
      'username': username,
      'auth_method': authMethod.name,
      'encrypted_password': encryptedPassword,
      'key_path': keyPath,
      'encrypted_passphrase': encryptedPassphrase,
      'is_favorite': isFavorite ? 1 : 0,
      'tags': tags.join(','),
      'keep_alive_interval': keepAliveInterval,
      'connection_timeout': connectionTimeout,
      'created_at': createdAt.toIso8601String(),
      'updated_at': updatedAt.toIso8601String(),
      'last_connected_at': lastConnectedAt?.toIso8601String(),
    };
  }

  factory SshConnection.fromMap(Map<String, dynamic> map) {
    return SshConnection(
      id: map['id'] as String,
      name: map['name'] as String,
      host: map['host'] as String,
      port: map['port'] as int,
      username: map['username'] as String,
      authMethod: AuthMethod.values.firstWhere(
        (e) => e.name == map['auth_method'],
        orElse: () => AuthMethod.password,
      ),
      encryptedPassword: map['encrypted_password'] as String?,
      keyPath: map['key_path'] as String?,
      encryptedPassphrase: map['encrypted_passphrase'] as String?,
      isFavorite: (map['is_favorite'] as int) == 1,
      tags: (map['tags'] as String?)?.split(',').where((t) => t.isNotEmpty).toList() ?? [],
      keepAliveInterval: map['keep_alive_interval'] as int? ?? 60,
      connectionTimeout: map['connection_timeout'] as int? ?? 30,
      createdAt: DateTime.parse(map['created_at'] as String),
      updatedAt: DateTime.parse(map['updated_at'] as String),
      lastConnectedAt: map['last_connected_at'] != null
          ? DateTime.parse(map['last_connected_at'] as String)
          : null,
    );
  }
}
