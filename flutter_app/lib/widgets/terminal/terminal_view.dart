import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:xterm/xterm.dart';
import '../../services/ssh_service.dart';
import '../../theme/app_theme.dart';

class SshTerminalView extends StatefulWidget {
  const SshTerminalView({super.key});

  @override
  State<SshTerminalView> createState() => _SshTerminalViewState();
}

class _SshTerminalViewState extends State<SshTerminalView> {
  final terminal = Terminal(maxLines: 10000);
  late final TerminalController terminalController;

  @override
  void initState() {
    super.initState();
    terminalController = TerminalController();
    
    // Listen to SSH output
    final sshService = Provider.of<SshService>(context, listen: false);
    sshService.output.listen((data) {
      terminal.write(data);
    });

    // Handle terminal input
    terminal.onOutput = (data) {
      sshService.write(data);
    };
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      color: const Color(0xFF140D26),
      child: TerminalView(
        terminal,
        controller: terminalController,
        autofocus: true,
        backgroundOpacity: 0,
        textStyle: TerminalStyle(
          // fontFamily: 'JetBrainsMono',
          fontSize: AppTheme.s(14),
        ),
      ),
    );
  }
}
