import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../../services/ssh_service.dart';
import '../../theme/app_theme.dart';

class CommandManagerSheet extends StatefulWidget {
  const CommandManagerSheet({super.key});

  @override
  State<CommandManagerSheet> createState() => _CommandManagerSheetState();
}

class _CommandManagerSheetState extends State<CommandManagerSheet> {
  String _activeTab = 'All Commands';

  @override
  Widget build(BuildContext context) {
    return Container(
      height: MediaQuery.of(context).size.height * 0.8,
      decoration: const BoxDecoration(
        color: Color(0xFF0F0B21),
        borderRadius: BorderRadius.only(
          topLeft: Radius.circular(24),
          topRight: Radius.circular(24),
        ),
      ),
      child: Column(
        children: [
          _buildDragHandle(),
          _buildHeader(),
          _buildActiveSessionInfo(),
          _buildSearchBar(),
          _buildTabs(),
          Expanded(child: _buildCommandList()),
          _buildBottomBar(),
        ],
      ),
    );
  }

  Widget _buildDragHandle() {
    return Center(
      child: Container(
        margin: const EdgeInsets.only(top: 12, bottom: 8),
        width: 40,
        height: 4,
        decoration: BoxDecoration(
          color: Colors.white10,
          borderRadius: BorderRadius.circular(2),
        ),
      ),
    );
  }

  Widget _buildHeader() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              const Icon(Icons.terminal, color: Color(0xFFA78BFA), size: 18),
              const SizedBox(width: 10),
              Text(
                'Command Manager',
                style: TextStyle(color: Colors.white, fontSize: AppTheme.s(20), fontWeight: FontWeight.bold),
              ),
            ],
          ),
          IconButton(
            icon: const Icon(Icons.search, color: Colors.white70),
            onPressed: () {},
          ),
        ],
      ),
    );
  }

  Widget _buildActiveSessionInfo() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
      alignment: Alignment.centerLeft,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'ACTIVE SESSION',
            style: TextStyle(color: Colors.white24, fontSize: AppTheme.s(10), fontWeight: FontWeight.bold, letterSpacing: 1.1),
          ),
          const SizedBox(height: 4),
          Text(
            'vince@192.168.1.195',
            style: TextStyle(color: const Color(0xFF81FFAD), fontSize: AppTheme.s(14), fontWeight: FontWeight.w600),
          ),
        ],
      ),
    );
  }

  Widget _buildSearchBar() {
    return Container(
      margin: const EdgeInsets.symmetric(horizontal: 20, vertical: 12),
      padding: const EdgeInsets.symmetric(horizontal: 16),
      height: 44,
      decoration: BoxDecoration(
        color: Colors.black26,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Row(
        children: [
          const Icon(Icons.search, color: Colors.white24, size: 18),
          const SizedBox(width: 12),
          Text('Search saved commands...', style: TextStyle(color: Colors.white24, fontSize: AppTheme.s(14))),
        ],
      ),
    );
  }

  Widget _buildTabs() {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 20.0, vertical: 8),
      child: Row(
        children: [
          _buildTabItem('All Commands'),
          const SizedBox(width: 8),
          _buildTabItem('PAS Web'),
        ],
      ),
    );
  }

  Widget _buildTabItem(String title) {
    final isSelected = _activeTab == title;
    return GestureDetector(
      onTap: () => setState(() => _activeTab = title),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFA78BFA) : Colors.white.withOpacity(0.05),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Text(
          title,
          style: TextStyle(
            color: isSelected ? Colors.white : Colors.white38,
            fontSize: AppTheme.s(13),
            fontWeight: isSelected ? FontWeight.bold : FontWeight.normal,
          ),
        ),
      ),
    );
  }

  Widget _buildCommandList() {
    return ListView(
      padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 10),
      children: [
        _buildCommandCard(
          icon: Icons.refresh,
          iconColor: const Color(0xFFA78BFA),
          title: 'Restart Service',
          subtitle: 'PRODUCTION • NODE-01',
          command: 'sh start.sh --env prod',
        ),
        _buildCommandCard(
          icon: Icons.analytics_outlined,
          iconColor: const Color(0xFF81FFAD),
          title: 'Fetch System Logs',
          subtitle: 'MONITORING • NODE-01',
          command: 'journalctl -xe -u nginx',
        ),
        _buildCommandCard(
          icon: Icons.cloud_download_outlined,
          iconColor: const Color(0xFFF472B6),
          title: 'Pull Latest Build',
          subtitle: 'DEPLOYMENT • MAIN-API',
          command: 'git pull origin main && npm install',
        ),
      ],
    );
  }

  Widget _buildCommandCard({
    required IconData icon,
    required Color iconColor,
    required String title,
    required String subtitle,
    required String command,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: const Color(0xFF1E1B4B).withOpacity(0.4),
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: Colors.white.withOpacity(0.05)),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.all(8),
                decoration: BoxDecoration(
                  color: iconColor.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: iconColor, size: 20),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(title, style: TextStyle(color: Colors.white, fontSize: AppTheme.s(16), fontWeight: FontWeight.bold)),
                    Text(subtitle, style: TextStyle(color: Colors.white24, fontSize: AppTheme.s(10), fontWeight: FontWeight.bold)),
                  ],
                ),
              ),
              const Icon(Icons.edit_outlined, color: Colors.white24, size: 18),
              const SizedBox(width: 10),
              const Icon(Icons.delete_outline, color: Colors.white24, size: 18),
            ],
          ),
          const SizedBox(height: 16),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
            decoration: BoxDecoration(
              color: Colors.black38,
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    command,
                    style: TextStyle(color: const Color(0xFF81FFAD), fontFamily: 'JetBrainsMono', fontSize: AppTheme.s(12)),
                  ),
                ),
                GestureDetector(
                  onTap: () {
                    final sshService = Provider.of<SshService>(context, listen: false);
                    sshService.write('$command\n');
                    Navigator.pop(context); // Close sheet on execute
                  },
                  child: const Icon(Icons.play_arrow_rounded, color: Colors.white, size: 20),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildBottomBar() {
    return Container(
      padding: EdgeInsets.only(left: 20, right: 20, bottom: MediaQuery.of(context).padding.bottom + 10, top: 10),
      decoration: BoxDecoration(
        border: Border(top: BorderSide(color: Colors.white.withOpacity(0.05))),
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: const [
              Icon(Icons.terminal_outlined, color: Colors.white24, size: 20),
              SizedBox(width: 24),
              Icon(Icons.code, color: Colors.white24, size: 20),
              SizedBox(width: 24),
              Icon(Icons.settings_outlined, color: Colors.white24, size: 20),
            ],
          ),
          FloatingActionButton.small(
            onPressed: () {},
            backgroundColor: const Color(0xFFA78BFA),
            child: const Icon(Icons.add, color: Colors.white),
          ),
        ],
      ),
    );
  }
}
