import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../widgets/terminal/terminal_view.dart';
import '../widgets/commands/command_manager_sheet.dart';
import '../stores/connection_store.dart';
import '../widgets/connections/connection_drawer.dart';
import '../theme/app_theme.dart';
import 'new_connection_screen.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  void _showCommandManager(BuildContext context) {
    showModalBottomSheet(
      context: context,
      backgroundColor: Colors.transparent,
      isScrollControlled: true,
      builder: (context) => const CommandManagerSheet(),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF140D26), // Deep purple background for the terminal area
      appBar: AppBar(
        backgroundColor: const Color(0xFF1F1A34), // Slightly lighter purple for the app bar
        elevation: 0,
        leading: Builder(
          builder: (context) => IconButton(
            icon: const Icon(Icons.menu, color: Colors.white70),
            onPressed: () => Scaffold.of(context).openDrawer(),
          ),
        ),
        title: Consumer<ConnectionStore>(
          builder: (context, store, child) {
            final activeConn = store.activeConnection;
            return Column(
              children: [
                Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Text(
                      activeConn?.name ?? 'SSH Terminal',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: AppTheme.s(16),
                        fontWeight: FontWeight.w600,
                      ),
                    ),
                    const SizedBox(width: 8),
                    Container(
                      width: 8,
                      height: 8,
                      decoration: BoxDecoration(
                        color: activeConn != null ? Colors.greenAccent : Colors.white24,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ],
                ),
                Text(
                  activeConn != null ? '${activeConn.username}@${activeConn.host}' : 'No active session',
                  style: TextStyle(
                    color: Colors.white54,
                    fontSize: AppTheme.s(12),
                  ),
                ),
              ],
            );
          },
        ),
        centerTitle: true,
        actions: [
          IconButton(
            icon: const Icon(Icons.more_horiz, color: Colors.white70),
            onPressed: () {},
          ),
        ],
      ),
      drawer: const ConnectionDrawer(),
      body: SafeArea(
        child: Stack(
          children: [
            const SshTerminalView(),
            // Floating trigger for Command Manager if we want, currently using Keyboard overlay in design
            // We can add a bottom bar or just auto-show it for demo purposes, or a floating action button
            Positioned(
              bottom: 16,
              right: 16,
              child: FloatingActionButton(
                backgroundColor: const Color(0xFF322F3E),
                child: const Icon(Icons.terminal, color: Colors.white),
                onPressed: () => _showCommandManager(context),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
