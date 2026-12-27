const useProcessedPlayers = (planDetails, selectedGameweek) => {
  if (!planDetails || !selectedGameweek) return [];

  const currentSquad =
    planDetails.squads?.[selectedGameweek - planDetails.start_gameweek];

  if (!currentSquad) return [];

  const subs = currentSquad.subs || [];
  const pickPosition = (player) =>
    player.pickPosition ??
    player.pick_position ??
    (typeof player.position === "number" ? player.position : null);
  const goalkeeper = subs.find(
    (player) =>
      player.position === "Goalkeeper" ||
      (typeof player.position === "number" &&
        (player.element_type === 1 || player.position === 1)),
  );
  const outfieldPlayers = subs.filter((player) => player !== goalkeeper);
  const hasFplPickOrder = outfieldPlayers.some((player) =>
    Number.isInteger(pickPosition(player)),
  );
  const gameweekIndex = selectedGameweek - 1;
  const compareStable = (a, b) => {
    const nameA = String(a.name || "").toLowerCase();
    const nameB = String(b.name || "").toLowerCase();
    if (nameA !== nameB) return nameA < nameB ? -1 : 1;

    const idA = String(a.id ?? "");
    const idB = String(b.id ?? "");
    return idA === idB ? 0 : idA < idB ? -1 : 1;
  };
  const sortedOutfieldPlayers = [...outfieldPlayers].sort((a, b) => {
    if (hasFplPickOrder) {
      const positionA = pickPosition(a);
      const positionB = pickPosition(b);
      if (Number.isInteger(positionA) && Number.isInteger(positionB)) {
        return positionA - positionB;
      }
      if (Number.isInteger(positionA)) return -1;
      if (Number.isInteger(positionB)) return 1;
    }

    const pointsA = Number(a.expectedPoints?.[gameweekIndex]) || 0;
    const pointsB = Number(b.expectedPoints?.[gameweekIndex]) || 0;
    return pointsB - pointsA || compareStable(a, b);
  });
  const sortedSubs = [
    ...(goalkeeper ? [goalkeeper] : []),
    ...sortedOutfieldPlayers,
  ];

  const players = [...(currentSquad.team || []), ...sortedSubs];

  return players.map((player) => ({
    ...player,
    expectedPoints: player.expectedPoints.map((point) =>
      Number(parseFloat(point).toFixed(2)),
    ),
  }));
};

export default useProcessedPlayers;
