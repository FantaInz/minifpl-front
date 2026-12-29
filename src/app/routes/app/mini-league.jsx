import React from "react";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Spinner,
  Stack,
  Table,
  Text,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

import { usePlayers } from "@/features/search/api/search-players";
import { useMiniLeague } from "@/features/mini-league/api/get-mini-league";
import { useUserLeagues } from "@/features/mini-league/api/get-user-leagues";
import LeagueSelect from "@/features/mini-league/league-select";
import {
  getStoredLeagueId,
  saveLeagueId,
} from "@/features/mini-league/league-id";
import { useUser } from "@/lib/auth";

const MiniLeaguePage = () => {
  const { t } = useTranslation();
  const { data: user } = useUser();
  const [leagueId, setLeagueId] = React.useState(getStoredLeagueId);
  const [submittedLeagueId, setSubmittedLeagueId] = React.useState("");
  const [validationError, setValidationError] = React.useState("");
  const parsedUserEntryId = Number(user?.squad_id);
  const userEntryId =
    Number.isInteger(parsedUserEntryId) && parsedUserEntryId > 0
      ? parsedUserEntryId
      : undefined;
  const {
    data: userLeagues,
    isLoading: isUserLeaguesLoading,
    error: userLeaguesError,
  } = useUserLeagues(userEntryId);
  const {
    data: league,
    isLoading,
    error,
  } = useMiniLeague(submittedLeagueId, userEntryId);
  const { data: playersData } = usePlayers({
    pageSize: 1000,
    pageNumber: 0,
    SortPoints: null,
  });

  React.useEffect(() => {
    if (
      !submittedLeagueId &&
      userLeagues?.some((userLeague) => String(userLeague.id) === leagueId)
    ) {
      setSubmittedLeagueId(leagueId);
    }
  }, [leagueId, submittedLeagueId, userLeagues]);

  const playerNames = new Map(
    (playersData?.players || []).map((player) => [
      Number(player.id),
      player.name,
    ]),
  );

  const handleLeagueIdChange = (event) => {
    const value = event.target.value;
    setLeagueId(value);
    saveLeagueId(value);
    if (!value) {
      setSubmittedLeagueId("");
    }
    setValidationError("");
  };

  const handleLeagueSelect = (value) => {
    setSubmittedLeagueId(value);
    setValidationError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const parsedLeagueId = Number(leagueId);
    if (!Number.isInteger(parsedLeagueId) || parsedLeagueId < 1) {
      setValidationError(t("miniLeague.invalidLeagueId"));
      return;
    }
    saveLeagueId(parsedLeagueId);
    setLeagueId(String(parsedLeagueId));
    setValidationError("");
    setSubmittedLeagueId(String(parsedLeagueId));
  };

  const rivals = (league?.standings || []).filter(
    (rival) => !userEntryId || Number(rival.entry_id) !== userEntryId,
  );
  const topRivalEo = Object.entries(league?.rival_eo || {})
    .map(([playerId, eo]) => ({
      playerId: Number(playerId),
      eo: Number(eo),
    }))
    .sort((first, second) => second.eo - first.eo);

  return (
    <Box
      p={{ base: 4, md: 8 }}
      borderWidth={1}
      borderRadius="lg"
      boxShadow="lg"
      bg="white"
      width="100%"
    >
      <Stack gap={6}>
        <Heading size="2xl">{t("miniLeague.title")}</Heading>
        <form onSubmit={handleSubmit}>
          <Flex gap={3} align="end" wrap="wrap">
            <LeagueSelect
              id="mini-league-id"
              label={t("miniLeague.leagueId")}
              value={leagueId}
              onChange={handleLeagueIdChange}
              onLeagueSelect={handleLeagueSelect}
              leagues={userLeagues || []}
              isLoading={isUserLeaguesLoading}
              error={userLeaguesError}
              invalid={Boolean(validationError)}
              errorText={validationError}
              placeholder={t("miniLeague.loadingLeagues")}
              manualPlaceholder={t("miniLeague.leagueIdPlaceholder")}
              manualLabel={t("miniLeague.manualLeagueId")}
              selectLabel={t("miniLeague.selectLeague")}
              noLeaguesLabel={t("miniLeague.noPrivateLeagues")}
            />
            <Button type="submit" colorPalette="blue" disabled={isLoading}>
              {t("miniLeague.refresh")}
            </Button>
          </Flex>
        </form>

        {isLoading && (
          <Flex align="center" gap={3} role="status">
            <Spinner size="sm" />
            <Text>{t("miniLeague.loading")}</Text>
          </Flex>
        )}

        {error && (
          <Text role="alert" color="red.600">
            {t("miniLeague.fetchError", { detail: error.message })}
          </Text>
        )}

        {league && (
          <Stack gap={6}>
            {league.is_truncated && (
              <Badge colorPalette="orange" variant="subtle" width="fit-content">
                {t("miniLeague.truncated", {
                  count: league.analyzed_rivals_count,
                })}
              </Badge>
            )}

            <Box>
              <Heading size="md" mb={3}>
                {t("miniLeague.rivals")}
              </Heading>
              <Table.ScrollArea borderWidth="1px" borderRadius="md">
                <Table.Root size="sm" striped variant="outline">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>
                        {t("miniLeague.position")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.teamManager")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.points")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.pointsDelta")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.chips")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.hitCost")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.lastCaptain")}
                      </Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {rivals.map((rival) => (
                      <Table.Row key={rival.entry_id}>
                        <Table.Cell>{rival.position}</Table.Cell>
                        <Table.Cell>
                          <Text fontWeight="medium">{rival.team_name}</Text>
                          <Text color="gray.600" fontSize="sm">
                            {rival.manager_name || "—"}
                          </Text>
                        </Table.Cell>
                        <Table.Cell>{rival.points}</Table.Cell>
                        <Table.Cell>
                          {rival.points_delta_to_user == null
                            ? "—"
                            : `${rival.points_delta_to_user > 0 ? "+" : ""}${rival.points_delta_to_user}`}
                        </Table.Cell>
                        <Table.Cell>
                          {rival.chips?.length
                            ? rival.chips
                                .map(
                                  (chip) =>
                                    `${t(`chipNames.${chip.name}`, { defaultValue: chip.name })} GW${chip.event}`,
                                )
                                .join(", ")
                            : "—"}
                        </Table.Cell>
                        <Table.Cell>
                          {rival.event_transfers_cost ?? "—"}
                        </Table.Cell>
                        <Table.Cell>
                          {rival.last_captain == null
                            ? "—"
                            : playerNames.get(Number(rival.last_captain)) ||
                              `#${rival.last_captain}`}
                        </Table.Cell>
                      </Table.Row>
                    ))}
                    {rivals.length === 0 && (
                      <Table.Row>
                        <Table.Cell colSpan={7}>
                          {t("miniLeague.noRivals")}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            </Box>

            <Box>
              <Heading size="md" mb={3}>
                {t("miniLeague.topEo")}
              </Heading>
              <Table.ScrollArea borderWidth="1px" borderRadius="md">
                <Table.Root size="sm" striped variant="outline">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>
                        {t("miniLeague.player")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("miniLeague.eo")}
                      </Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {topRivalEo.map(({ playerId, eo }) => (
                      <Table.Row key={playerId}>
                        <Table.Cell>
                          {playerNames.get(playerId) || `#${playerId}`}
                        </Table.Cell>
                        <Table.Cell>{(eo * 100).toFixed(0)}%</Table.Cell>
                      </Table.Row>
                    ))}
                    {topRivalEo.length === 0 && (
                      <Table.Row>
                        <Table.Cell colSpan={2}>
                          {t("miniLeague.noEo")}
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            </Box>
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default MiniLeaguePage;
