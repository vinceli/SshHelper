import 'package:sqflite/sqflite.dart';
import 'package:path/path.dart';
import '../models/ssh_connection.dart';
import '../models/command.dart';

class DatabaseService {
  static final DatabaseService _instance = DatabaseService._internal();
  static Database? _database;

  factory DatabaseService() => _instance;

  DatabaseService._internal();

  Future<Database> get database async {
    if (_database != null) return _database!;
    _database = await _initDatabase();
    return _database!;
  }

  Future<Database> _initDatabase() async {
    String path = join(await getDatabasesPath(), 'ssh_helper.db');
    return await openDatabase(
      path,
      version: 1,
      onCreate: _onCreate,
    );
  }

  Future<void> _onCreate(Database db, int version) async {
    await db.execute('''
      CREATE TABLE connections (
        id TEXT PRIMARY KEY,
        name TEXT,
        host TEXT,
        port INTEGER,
        username TEXT,
        auth_method TEXT,
        key_path TEXT,
        is_favorite INTEGER,
        tags TEXT,
        keep_alive_interval INTEGER,
        connection_timeout INTEGER,
        created_at TEXT,
        updated_at TEXT,
        last_connected_at TEXT
      )
    ''');

    await db.execute('''
      CREATE TABLE command_groups (
        id TEXT PRIMARY KEY,
        name TEXT,
        icon TEXT,
        sort_order INTEGER
      )
    ''');

    await db.execute('''
      CREATE TABLE commands (
        id TEXT PRIMARY KEY,
        group_id TEXT,
        name TEXT,
        type TEXT,
        command TEXT,
        uses_template_vars INTEGER,
        hotkey TEXT,
        sort_order INTEGER,
        created_at TEXT,
        FOREIGN KEY (group_id) REFERENCES command_groups (id)
      )
    ''');

    await db.execute('''
      CREATE TABLE macro_steps (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        command_id TEXT,
        command TEXT,
        delay_after_ms INTEGER,
        continue_on_error INTEGER,
        sort_order INTEGER,
        FOREIGN KEY (command_id) REFERENCES commands (id)
      )
    ''');
  }

  // Connections
  Future<List<SshConnection>> getConnections() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('connections', orderBy: 'updated_at DESC');
    return List.generate(maps.length, (i) => SshConnection.fromMap(maps[i]));
  }

  Future<void> insertConnection(SshConnection connection) async {
    final db = await database;
    await db.insert('connections', connection.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  Future<void> deleteConnection(String id) async {
    final db = await database;
    await db.delete('connections', where: 'id = ?', whereArgs: [id]);
  }

  // Command Groups
  Future<List<CommandGroup>> getCommandGroups() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('command_groups', orderBy: 'sort_order ASC');
    return List.generate(maps.length, (i) => CommandGroup.fromMap(maps[i]));
  }

  Future<void> insertCommandGroup(CommandGroup group) async {
    final db = await database;
    await db.insert('command_groups', group.toMap(), conflictAlgorithm: ConflictAlgorithm.replace);
  }

  // Commands
  Future<List<Command>> getCommands() async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query('commands', orderBy: 'sort_order ASC');
    
    List<Command> result = [];
    for (var map in maps) {
      final steps = await getMacroSteps(map['id'] as String);
      // Constructing Command with steps (Command model doesn't have fromMap for steps yet, but we'll use a factory if needed or manual map)
      result.add(Command(
        id: map['id'] as String,
        groupId: map['group_id'] as String,
        name: map['name'] as String,
        type: map['type'] == 'macro' ? CommandType.macro : CommandType.single,
        command: map['command'] as String?,
        steps: steps,
        usesTemplateVars: (map['uses_template_vars'] as int) == 1,
        hotkey: map['hotkey'] as String?,
        sortOrder: map['sort_order'] as int,
        createdAt: DateTime.parse(map['created_at'] as String),
      ));
    }
    return result;
  }

  Future<void> deleteCommandGroup(String id) async {
    final db = await database;
    await db.delete('command_groups', where: 'id = ?', whereArgs: [id]);
  }

  // Commands
  Future<void> insertCommand(Command command) async {
    final db = await database;
    await db.transaction((txn) async {
      await txn.insert('commands', {
        'id': command.id,
        'group_id': command.groupId,
        'name': command.name,
        'type': command.type.name,
        'command': command.command,
        'uses_template_vars': command.usesTemplateVars ? 1 : 0,
        'hotkey': command.hotkey,
        'sort_order': command.sortOrder,
        'created_at': command.createdAt.toIso8601String(),
      }, conflictAlgorithm: ConflictAlgorithm.replace);

      if (command.steps != null) {
        await txn.delete('macro_steps', where: 'command_id = ?', whereArgs: [command.id]);
        for (var i = 0; i < command.steps!.length; i++) {
          final step = command.steps![i];
          await txn.insert('macro_steps', {
            'command_id': command.id,
            'command': step.command,
            'delay_after_ms': step.delayAfterMs,
            'continue_on_error': step.continueOnError ? 1 : 0,
            'sort_order': i,
          });
        }
      }
    });
  }

  Future<void> deleteCommand(String id) async {
    final db = await database;
    await db.transaction((txn) async {
      await txn.delete('macro_steps', where: 'command_id = ?', whereArgs: [id]);
      await txn.delete('commands', where: 'id = ?', whereArgs: [id]);
    });
  }

  Future<List<MacroStep>> getMacroSteps(String commandId) async {
    final db = await database;
    final List<Map<String, dynamic>> maps = await db.query(
      'macro_steps',
      where: 'command_id = ?',
      whereArgs: [commandId],
      orderBy: 'sort_order ASC',
    );
    return List.generate(maps.length, (i) => MacroStep.fromMap(maps[i]));
  }
}
