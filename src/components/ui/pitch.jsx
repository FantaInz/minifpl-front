import React from "react";
import PropTypes from "prop-types";
import { Box, Flex, Text } from "@chakra-ui/react";
import Player from "@/components/ui/player";
import footballField from "@/assets/Football_field.svg";

const getPlayerRole = (player) =>
  typeof player.position === "string"
    ? player.position
    : { 1: "Goalkeeper", 2: "Defender", 3: "Midfielder", 4: "Forward" }[
        player.element_type
      ] || "";

function groupPlayersByPosition(players) {
  const gk = players.filter((p) => getPlayerRole(p) === "Goalkeeper");
  const def = players.filter((p) => getPlayerRole(p) === "Defender");
  const mid = players.filter((p) => getPlayerRole(p) === "Midfielder");
  const fwd = players.filter((p) => getPlayerRole(p) === "Forward");

  return { gk, def, mid, fwd };
}

const getPickPosition = (player) => {
  const value =
    player.pickPosition ??
    player.pick_position ??
    (typeof player.position === "number" ? player.position : undefined);

  return Number.isInteger(value) && value >= 1 && value <= 15 ? value : null;
};

export const splitPlayersByPickOrder = (players) => {
  const hasFplBenchOrder = players.some((player) => {
    const position = getPickPosition(player);
    return position !== null && position >= 12;
  });

  if (!hasFplBenchOrder) {
    return {
      mainPlayers: players.slice(0, -4),
      benchPlayers: players.slice(-4),
    };
  }

  const orderedPlayers = [...players].sort(
    (a, b) => (getPickPosition(a) ?? 16) - (getPickPosition(b) ?? 16),
  );

  return {
    mainPlayers: orderedPlayers.filter(
      (player) => getPickPosition(player) < 12,
    ),
    benchPlayers: orderedPlayers.filter(
      (player) => getPickPosition(player) >= 12,
    ),
  };
};

const getDisplayPoints = (player, gameweek, displayMode) => {
  const { points, expectedPoints } = player;
  const lastPoints = points[gameweek - 1];
  const futurePoints = expectedPoints[gameweek - 1];

  if (displayMode === "actual") {
    return {
      actual: player.actual_points,
      expected: futurePoints,
      mode: "live",
    };
  }

  return {
    actual: displayMode === "both" ? lastPoints : points[points.length - 1],
    expected: futurePoints,
    mode: displayMode,
  };
};

const Pitch = ({
  players,
  gameweek,
  displayMode,
  captainId,
  viceCaptainId,
  showBenchPrices,
  benchHeading,
  fixedExpectedPoints,
}) => {
  const { benchPlayers, mainPlayers } = splitPlayersByPickOrder(players);

  const { gk, def, mid, fwd } = groupPlayersByPosition(mainPlayers);

  const renderRow = (playersRow) => (
    <Flex justify="center" wrap="wrap" gap={[1, 2]}>
      {playersRow.map((player) => {
        const displayPoints = getDisplayPoints(player, gameweek, displayMode);

        return (
          <Player
            key={player.id}
            name={player.name}
            webName={player.webName}
            team={player.team}
            position={getPlayerRole(player)}
            points={displayPoints}
            isCaptain={player.id === captainId}
            isViceCaptain={player.id === viceCaptainId}
            fixedExpectedPoints={fixedExpectedPoints}
          />
        );
      })}
    </Flex>
  );

  return (
    <Box mx="auto" maxW="580px">
      <Box
        display="flex"
        flexDirection="column"
        justifyContent="space-between"
        width="100%"
        aspectRatio="2 / 3"
        p={4}
        bg="green.600"
        bgImage={`url("${footballField}")`}
        bgSize="contain"
        bgPosition="center top"
        bgRepeat="no-repeat"
      >
        {gk.length > 0 && renderRow(gk)}
        {def.length > 0 && renderRow(def)}
        {mid.length > 0 && renderRow(mid)}
        {fwd.length > 0 && renderRow(fwd)}
      </Box>
      {benchPlayers.length > 0 && (
        <Box
          width="100%"
          bg="blue.200"
          mt={[4, 6]}
          borderRadius="md"
          p={[0, 5]}
        >
          {benchHeading && (
            <Text fontWeight="bold" mb={3}>
              {benchHeading}
            </Text>
          )}
          <Flex justify="center" wrap="wrap" gap={[3, 8]}>
            {benchPlayers.map((player) => {
              const displayPoints = getDisplayPoints(
                player,
                gameweek,
                displayMode,
              );

              return (
                <Player
                  key={player.id}
                  name={player.name}
                  webName={player.webName}
                  team={player.team}
                  position={getPlayerRole(player)}
                  points={displayPoints}
                  isCaptain={player.id === captainId}
                  isViceCaptain={player.id === viceCaptainId}
                  price={showBenchPrices ? player.price : undefined}
                  fixedExpectedPoints={fixedExpectedPoints}
                />
              );
            })}
          </Flex>
        </Box>
      )}
    </Box>
  );
};

Pitch.propTypes = {
  players: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      webName: PropTypes.string,
      position: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
        .isRequired,
      pickPosition: PropTypes.number,
      pick_position: PropTypes.number,
      element_type: PropTypes.number,
      price: PropTypes.number,
      team: PropTypes.shape({
        id: PropTypes.number.isRequired,
        name: PropTypes.string.isRequired,
        code: PropTypes.string,
        short_name: PropTypes.string,
      }).isRequired,
      points: PropTypes.arrayOf(PropTypes.number).isRequired,
      expectedPoints: PropTypes.arrayOf(PropTypes.number).isRequired,
      actual_points: PropTypes.number,
    }),
  ).isRequired,
  gameweek: PropTypes.number.isRequired,
  displayMode: PropTypes.oneOf(["actual", "expected", "both"]).isRequired,
  captainId: PropTypes.number,
  viceCaptainId: PropTypes.number,
  showBenchPrices: PropTypes.bool,
  benchHeading: PropTypes.string,
  fixedExpectedPoints: PropTypes.bool,
};

export default Pitch;
