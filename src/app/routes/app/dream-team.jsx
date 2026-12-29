import React from "react";
import {
  Box,
  Flex,
  Heading,
  NativeSelect,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
} from "@chakra-ui/react";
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
  const availableWeeks = nextWeek
    ? Array.from({ length: max - nextWeek + 1 }, (_, index) => nextWeek + index)
    : [];
  const week = availableWeeks.includes(selectedWeek) ? selectedWeek : nextWeek;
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
    <Box
      p={{ base: 4, md: 8 }}
      bg="white"
      borderRadius="lg"
      maxW="720px"
      mx="auto"
    >
      <Stack gap={5}>
        <Flex
          justify="space-between"
          align={{ base: "stretch", sm: "end" }}
          direction={{ base: "column", sm: "row" }}
          gap={4}
        >
          <Heading size="2xl">{t("dreamTeam.title")}</Heading>
          {!loadingRange && !maxError && availableWeeks.length > 0 && (
            <Box minW={{ sm: "160px" }}>
              <Text as="label" htmlFor="dream-team-week" fontWeight="medium">
                {t("dreamTeam.gameweek")}
              </Text>
              <NativeSelect.Root mt={1}>
                <NativeSelect.Field
                  id="dream-team-week"
                  value={week ?? ""}
                  onChange={(event) =>
                    setSelectedWeek(Number(event.target.value))
                  }
                >
                  <option value="" disabled>
                    {t("dreamTeam.chooseGameweek")}
                  </option>
                  {availableWeeks.map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Box>
          )}
        </Flex>
        {loadingRange ? (
          <Flex gap={3} align="center">
            <Spinner role="status" />
            <Text>{t("loading.data")}</Text>
          </Flex>
        ) : maxError ? (
          <Text role="alert" color="red.600">
            {t("error.maxWeekFetch")}
          </Text>
        ) : availableWeeks.length === 0 ? (
          <Text>{t("dreamTeam.noUpcoming")}</Text>
        ) : (
          <>
            {(squadError || userError) && (
              <Text role="alert" color="red.600">
                {t("searchForm.squadError")}
              </Text>
            )}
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
                <SimpleGrid
                  columns={{ base: 2, sm: 4 }}
                  gap={{ base: 2, sm: 3 }}
                >
                  <Box
                    p={{ base: 2, sm: 4 }}
                    bg="gray.50"
                    borderWidth="1px"
                    borderRadius="lg"
                  >
                    <Text fontSize="sm" color="gray.600">
                      {t("dreamTeam.budget")}
                    </Text>
                    <Text fontWeight="bold">
                      {(totalPrice / 10).toFixed(1)}M / 100.0M
                    </Text>
                  </Box>
                  <Box
                    p={{ base: 2, sm: 4 }}
                    bg="gray.50"
                    borderWidth="1px"
                    borderRadius="lg"
                  >
                    <Text fontSize="sm" color="gray.600">
                      {t("dreamTeam.points")}
                    </Text>
                    <Text fontWeight="bold">
                      {Number(data.estimated_points).toFixed(2)}
                    </Text>
                  </Box>
                  <Box
                    p={{ base: 2, sm: 4 }}
                    bg="gray.50"
                    borderWidth="1px"
                    borderRadius="lg"
                  >
                    <Text fontSize="sm" color="gray.600">
                      {t("dreamTeam.captain")}
                    </Text>
                    <Text fontWeight="bold">
                      {data.captain?.webName || data.captain?.name || "-"}
                    </Text>
                  </Box>
                  <Box
                    p={{ base: 2, sm: 4 }}
                    bg="gray.50"
                    borderWidth="1px"
                    borderRadius="lg"
                  >
                    <Text fontSize="sm" color="gray.600">
                      {t("dreamTeam.viceCaptain")}
                    </Text>
                    <Text fontWeight="bold">
                      {data.vice_captain?.webName ||
                        data.vice_captain?.name ||
                        "-"}
                    </Text>
                  </Box>
                </SimpleGrid>
                <Pitch
                  players={players}
                  gameweek={week}
                  displayMode="expected"
                  captainId={data.captain?.id}
                  viceCaptainId={data.vice_captain?.id}
                  showBenchPrices
                  fixedExpectedPoints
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
