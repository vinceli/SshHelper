import 'package:flutter/foundation.dart';
import '../models/command.dart';
import '../services/database_service.dart';

class CommandStore with ChangeNotifier {
  final DatabaseService _db = DatabaseService();

  List<CommandGroup> _groups = [];
  List<Command> _commands = [];

  List<CommandGroup> get groups => _groups;
  List<Command> get commands => _commands;

  Future<void> loadCommands() async {
    _groups = await _db.getCommandGroups();
    _commands = await _db.getCommands();
    notifyListeners();
  }

  List<Command> getCommandsForGroup(String groupId) {
    return _commands.where((c) => c.groupId == groupId).toList();
  }

  // Add more methods for CRUD operations on commands and groups...
}
