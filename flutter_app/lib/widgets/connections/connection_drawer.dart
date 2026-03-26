import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../stores/connection_store.dart';
import '../../services/ssh_service.dart';
import '../../screens/new_connection_screen.dart';
import '../../theme/app_theme.dart';

class ConnectionDrawer extends StatelessWidget {
  const ConnectionDrawer({super.key});

  @override
  Widget build(BuildContext context) {
    return Drawer(
      backgroundColor: const Color(0xFF0F0B21),
      child: Column(
        children: [
          DrawerHeader(
            decoration: const BoxDecoration(color: Color(0xFF1E1B4B)),
            child: Center(
              child: Text(
                'Connections',
                style: TextStyle(color: Colors.white, fontSize: AppTheme.s(20), fontWeight: FontWeight.bold),
              ),
            ),
          ),
          ListTile(
            leading: const Icon(Icons.add, color: Color(0xFFA78BFA)),
            title: Text('New Connection', style: TextStyle(color: Colors.white, fontSize: AppTheme.s(16))),
            onTap: () {
              Navigator.pop(context);
              Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => const NewConnectionScreen()),
              );
            },
          ),
          const Divider(color: Colors.white12),
          Expanded(
            child: Consumer<ConnectionStore>(
              builder: (context, store, child) {
                return ListView.builder(
                  itemCount: store.connections.length,
                  itemBuilder: (context, index) {
                    final conn = store.connections[index];
                    final isActive = store.activeConnection?.id == conn.id;
                    return ListTile(
                      leading: Icon(
                        Icons.dns,
                        color: isActive ? const Color(0xFF81FFAD) : Colors.white24,
                      ),
                      title: Text(
                        conn.name,
                        style: TextStyle(
                          color: isActive ? Colors.white : Colors.white70,
                          fontWeight: isActive ? FontWeight.bold : FontWeight.normal,
                          fontSize: AppTheme.s(14),
                        ),
                      ),
                      subtitle: Text(
                        '${conn.username}@${conn.host}',
                        style: TextStyle(color: Colors.white24, fontSize: AppTheme.s(12)),
                      ),
                      onTap: () async {
                        Navigator.pop(context);
                        final sshService = Provider.of<SshService>(context, listen: false);
                        // TODO: Prompt for password if not saved (secure storage check)
                        try {
                          await sshService.connect(conn);
                          store.setActiveConnection(conn);
                        } catch (e) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(content: Text('連線失敗: $e')),
                          );
                        }
                      },
                      trailing: IconButton(
                        icon: const Icon(Icons.delete_outline, color: Colors.white24, size: 18),
                        onPressed: () => store.deleteConnection(conn.id),
                      ),
                    );
                  },
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
