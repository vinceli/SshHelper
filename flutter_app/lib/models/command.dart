class MacroStep {
  final String command;
  final int delayAfterMs;
  final bool continueOnError;

  MacroStep({
    required this.command,
    this.delayAfterMs = 500,
    this.continueOnError = false,
  });

  Map<String, dynamic> toMap() => {
        'command': command,
        'delay_after_ms': delayAfterMs,
        'continue_on_error': continueOnError ? 1 : 0,
      };

  factory MacroStep.fromMap(Map<String, dynamic> map) => MacroStep(
        command: map['command'] as String,
        delayAfterMs: map['delay_after_ms'] as int? ?? 500,
        continueOnError: (map['continue_on_error'] as int?) == 1,
      );
}

class CommandGroup {
  final String id;
  final String name;
  final String? icon;
  final int sortOrder;

  CommandGroup({
    required this.id,
    required this.name,
    this.icon,
    this.sortOrder = 0,
  });

  Map<String, dynamic> toMap() => {
        'id': id,
        'name': name,
        'icon': icon,
        'sort_order': sortOrder,
      };

  factory CommandGroup.fromMap(Map<String, dynamic> map) => CommandGroup(
        id: map['id'] as String,
        name: map['name'] as String,
        icon: map['icon'] as String?,
        sortOrder: map['sort_order'] as int? ?? 0,
      );
}

enum CommandType { single, macro }

class Command {
  final String id;
  final String groupId;
  final String name;
  final CommandType type;
  final String? command;
  final List<MacroStep>? steps;
  final bool usesTemplateVars;
  final String? hotkey;
  final int sortOrder;
  final DateTime createdAt;

  Command({
    required this.id,
    required this.groupId,
    required this.name,
    this.type = CommandType.single,
    this.command,
    this.steps,
    this.usesTemplateVars = false,
    this.hotkey,
    this.sortOrder = 0,
    DateTime? createdAt,
  }) : createdAt = createdAt ?? DateTime.now();
}
