import { useState } from 'react';
import { AppModal, Box, Flex, Text } from '../ui';
import { setPlayerActive } from '../../services';
import type { Player } from '../../services';

interface ManageActivePlayersModalProps {
  isOpen: boolean;
  onClose: () => void;
  players: Player[];
  onToggle: (playerId: string, active: boolean) => void;
}

function ManageActivePlayersModal({
  isOpen,
  onClose,
  players,
  onToggle,
}: ManageActivePlayersModalProps) {
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());

  const handleToggle = async (player: Player) => {
    const newActive = !player.active;
    setPendingIds((prev) => new Set(prev).add(player.id));
    try {
      await setPlayerActive(player.id, newActive);
      onToggle(player.id, newActive);
    } catch {
      // revert on failure — onToggle was not called so state is unchanged
    } finally {
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(player.id);
        return next;
      });
    }
  };

  const sorted = [...players].sort((a, b) => a.id.localeCompare(b.id));

  return (
    <AppModal
      isOpen={isOpen}
      onClose={() => onClose()}
      title="Manage Active Players"
    >
      <Box p={4}>
        <Text mb={4} color="gray.300">
          Uncheck players to hide them from the default leaderboard view.
        </Text>

        <Box maxH="400px" overflowY="auto">
          {sorted.map((player) => (
            <Flex
              key={player.id}
              align="center"
              py={2}
              px={2}
              borderBottom="1px solid"
              borderColor="whiteAlpha.100"
              _hover={{ bg: 'whiteAlpha.50' }}
              cursor="pointer"
              onClick={() => !pendingIds.has(player.id) && handleToggle(player)}
              gap={3}
            >
              <Box
                w="20px"
                h="20px"
                borderRadius="sm"
                border="2px solid"
                borderColor={player.active ? 'green.400' : 'whiteAlpha.400'}
                bg={player.active ? 'green.400' : 'transparent'}
                display="flex"
                alignItems="center"
                justifyContent="center"
                flexShrink={0}
                opacity={pendingIds.has(player.id) ? 0.5 : 1}
              >
                {player.active && (
                  <Text fontSize="xs" color="white" fontWeight="bold" lineHeight={1}>
                    ✓
                  </Text>
                )}
              </Box>
              <Text
                flex={1}
                opacity={player.active ? 1 : 0.5}
              >
                {player.id}
              </Text>
              <Text fontSize="sm" color="gray.400">
                {Math.round(player.rating)}
              </Text>
            </Flex>
          ))}
        </Box>
      </Box>
    </AppModal>
  );
}

export default ManageActivePlayersModal;
