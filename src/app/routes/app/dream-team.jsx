import React from "react";
import { Box, Flex, Heading, Spinner, Stack, Text } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

import Pitch from "@/components/ui/pitch";
import { useDreamTeam } from "@/features/dream-team/api/get-dream-team";
import { useMaxWeek } from "@/features/search/api/get-max-predictions";
import { useSquad } from "@/features/solver/api/get-squad";
import { useUser } from "@/lib/auth";

const DreamTeamPage = () => {
  const { t } = useTranslation();
  const {
    data: maxWeek,
    isLoading: isMaxLoading,
    error: maxError,
  } = useMaxWeek();
  const { data: user, isLoading: isUserLoading, error: userError } = useUser();
  const squadId = user?.squad_id;
  const {
    data: squad,
    isLoading: isSquadLoading,
    error: squadError,
  } = useSquad(squadId, { queryConfig: { enabled: !!squadId } });
  const [selectedWeek, setSelectedWeek] = React.useState(null);
  const max = Number.isInteger(maxWeek) ? Math.min(maxWeek, 38) : 0;
  const nextWeek =
    Number.isInteger(squad?.lastUpdate) &&
    squad.lastUpdate >= 0 &&
    squad.lastUpdate + 1 <= max
      ? squad.lastUpdate + 1
      : null;
  const week = selectedWeek ?? nextWeek;
  const { data, isFetching, isSuccess, error } = useDreamTeam(week);
  const loadingRange =
    isMaxLoading || isUserLoading || (squadId && isSquadLoading);

  const players = [...(data?.team || []), ...(data?.subs || [])].map(
    (player) => ({
      ...player,
      expectedPoints: player.expectedPoints.map((points) =>
        Number(Number(points).toFixed(2)),
      ),
    }),
  );
  const totalPrice = players.reduce((total, player) => total + player.price, 0);

  return (
    <Box p={{ base: 4, md: 8 }} bg="white" borderRadius="lg">
      <Stack gap={5}>
        <Heading size="2xl">{t("dreamTeam.title")}</Heading>
        {loadingRange ? (
          <Flex gap={3} align="center">
            <Spinner role="status" />
            <Text>{t("loading.data")}</Text>
          </Flex>
        ) : maxError ? (
          <Text role="alert" color="red.600">
            {t("error.maxWeekFetch")}
          </Text>
        ) : max < 1 ? (
          <Text>{t("dreamTeam.empty")}</Text>
        ) : (
          <>
            {(squadError || userError) && (
              <Text role="alert" color="red.600">
                {t("searchForm.squadError")}
              </Text>
            )}
            {!nextWeek && <Text>{t("dreamTeam.noUpcoming")}</Text>}
            <Box>
              <label htmlFor="dream-team-week">{t("dreamTeam.gameweek")}</label>{" "}
              <select
                id="dream-team-week"
                value={week ?? ""}
                onChange={(event) =>
                  setSelectedWeek(Number(event.target.value))
                }
              >
                <option value="" disabled>
                  {t("dreamTeam.chooseGameweek")}
                </option>
                {Array.from({ length: max }, (_, index) => index + 1).map(
                  (value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ),
                )}
              </select>
            </Box>
            {week && isFetching ? (
              <Flex gap={3} align="center">
                <Spinner role="status" />
                <Text>{t("dreamTeam.loading")}</Text>
              </Flex>
            ) : error ? (
              <Text role="alert" color="red.600">
                {t("dreamTeam.error")}
              </Text>
            ) : week && isSuccess && !data?.team?.length ? (
              <Text>{t("dreamTeam.empty")}</Text>
            ) : data?.team?.length ? (
              <>
                <Stack gap={1}>
                  <Text>
                    {t("dreamTeam.budget")}: {(totalPrice / 10).toFixed(1)}M /
                    100.0M
                  </Text>
                  <Text>
                    {t("dreamTeam.points")}:{" "}
                    {Number(data.estimated_points).toFixed(2)}
                  </Text>
                  {data.captain && (
                    <Text>
                      {t("dreamTeam.captain")}:{" "}
                      {data.captain.webName || data.captain.name}
                    </Text>
                  )}
                </Stack>
                <Pitch
                  players={players}
                  gameweek={week}
                  displayMode="expected"
                  captainId={data.captain?.id}
                  showBenchPrices
                  benchHeading={t("dreamTeam.bench")}
                />
              </>
            ) : null}
          </>
        )}
      </Stack>
    </Box>
  );
};

export default DreamTeamPage;
