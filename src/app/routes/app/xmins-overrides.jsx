import React from "react";
import {
  Box,
  Flex,
  Heading,
  Input,
  NativeSelect,
  Spinner,
  Stack,
  Table,
  Text,
} from "@chakra-ui/react";
import Select from "react-select";
import { useTranslation } from "react-i18next";

import { Field } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import customStyles from "@/config/select-styles";
import { usePlayers } from "@/features/search/api/search-players";
import {
  useClearXminsOverrides,
  useDeleteXminsOverride,
  useUpsertXminsOverride,
  useXminsOverrides,
} from "@/features/xmins-overrides/api/xmins-overrides";

const XMinsOverridesPage = () => {
  const { t } = useTranslation();
  const [selectedPlayer, setSelectedPlayer] = React.useState(null);
  const [overrideMins, setOverrideMins] = React.useState("90");
  const [scope, setScope] = React.useState("next_gw");
  const [note, setNote] = React.useState("");
  const { data: overrides, isLoading, error } = useXminsOverrides();
  const {
    data: playersData,
    isLoading: isPlayersLoading,
    error: playersError,
  } = usePlayers({
    pageSize: 1000,
    pageNumber: 0,
    SortPoints: null,
  });
  const saveMutation = useUpsertXminsOverride();
  const deleteMutation = useDeleteXminsOverride();
  const clearMutation = useClearXminsOverrides();

  const playerOptions = (playersData?.players || []).map((player) => ({
    value: String(player.id),
    label: [player.name, player.team?.name, player.position]
      .filter(Boolean)
      .join(" · "),
  }));
  const activeOverrides = overrides || [];
  const mutationError =
    saveMutation.error || deleteMutation.error || clearMutation.error;

  const handlePlayerChange = (player) => {
    setSelectedPlayer(player);
    const existingOverride = activeOverrides.find(
      (override) => String(override.player_id) === player?.value,
    );
    if (existingOverride) {
      setOverrideMins(String(existingOverride.override_mins));
      setScope(existingOverride.scope);
      setNote(existingOverride.note || "");
    } else {
      setOverrideMins("90");
      setScope("next_gw");
      setNote("");
    }
  };

  const handleSave = (event) => {
    event.preventDefault();
    const minutes = Number(overrideMins);
    if (
      !selectedPlayer ||
      !Number.isFinite(minutes) ||
      minutes < 0 ||
      minutes > 90
    ) {
      return;
    }

    saveMutation.mutate(
      {
        playerId: selectedPlayer.value,
        override_mins: minutes,
        scope,
        note: note.trim() || null,
      },
      {
        onSuccess: () => {
          setSelectedPlayer(null);
          setOverrideMins("90");
          setScope("next_gw");
          setNote("");
        },
      },
    );
  };

  const handleClearAll = () => {
    if (window.confirm(t("xminsOverrides.clearConfirm"))) {
      clearMutation.mutate();
    }
  };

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
        <Heading size="2xl">{t("xminsOverrides.title")}</Heading>
        <Text color="gray.600">{t("xminsOverrides.description")}</Text>

        <Box as="form" onSubmit={handleSave}>
          <Stack gap={4}>
            <Field label={t("xminsOverrides.player")}>
              <Select
                inputId="xmins-override-player"
                aria-label={t("xminsOverrides.player")}
                options={playerOptions}
                value={selectedPlayer}
                onChange={handlePlayerChange}
                isLoading={isPlayersLoading}
                isClearable
                placeholder={t("xminsOverrides.playerPlaceholder")}
                styles={customStyles({
                  minWidth: "220px",
                  fontSize: "0.875rem",
                })}
              />
            </Field>

            <Flex align="end" gap={3} wrap="wrap">
              <Field label={t("xminsOverrides.minutes")}>
                <Input
                  aria-label={t("xminsOverrides.minutes")}
                  type="number"
                  min="0"
                  max="90"
                  step="1"
                  value={overrideMins}
                  onChange={(event) => setOverrideMins(event.target.value)}
                  width="120px"
                />
              </Field>
              <Flex gap={2} pb={1}>
                {[
                  ["0", "quickOut"],
                  ["60", "quickReturn"],
                  ["90", "quickCertain"],
                ].map(([minutes, label]) => (
                  <Button
                    key={minutes}
                    type="button"
                    size="sm"
                    variant={overrideMins === minutes ? "solid" : "outline"}
                    onClick={() => setOverrideMins(minutes)}
                  >
                    {t(`xminsOverrides.${label}`)}
                  </Button>
                ))}
              </Flex>
            </Flex>

            <Field label={t("xminsOverrides.scope")}>
              <NativeSelect.Root size="sm" maxWidth="320px">
                <NativeSelect.Field
                  value={scope}
                  onChange={(event) => setScope(event.target.value)}
                >
                  <option value="next_gw">
                    {t("xminsOverrides.nextGameweek")}
                  </option>
                  <option value="all_gws">
                    {t("xminsOverrides.allGameweeks")}
                  </option>
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
            </Field>

            <Field label={t("xminsOverrides.note")}>
              <Input
                aria-label={t("xminsOverrides.note")}
                value={note}
                maxLength={500}
                onChange={(event) => setNote(event.target.value)}
                placeholder={t("xminsOverrides.notePlaceholder")}
                maxWidth="520px"
              />
            </Field>

            {(playersError || mutationError) && (
              <Text role="alert" color="red.600">
                {t("xminsOverrides.error", {
                  detail: playersError?.message || mutationError?.message,
                })}
              </Text>
            )}

            <Button
              type="submit"
              colorPalette="blue"
              width="fit-content"
              loading={saveMutation.isPending}
              disabled={
                !selectedPlayer ||
                !Number.isFinite(Number(overrideMins)) ||
                Number(overrideMins) < 0 ||
                Number(overrideMins) > 90
              }
            >
              {t("xminsOverrides.save")}
            </Button>
          </Stack>
        </Box>

        <Flex align="center" justify="space-between" gap={3} wrap="wrap">
          <Heading size="md">{t("xminsOverrides.activeTitle")}</Heading>
          {activeOverrides.length > 0 && (
            <Button
              type="button"
              colorPalette="red"
              variant="outline"
              loading={clearMutation.isPending}
              onClick={handleClearAll}
            >
              {t("xminsOverrides.clearAll")}
            </Button>
          )}
        </Flex>

        {isLoading && (
          <Flex align="center" gap={3} role="status">
            <Spinner size="sm" />
            <Text>{t("xminsOverrides.loading")}</Text>
          </Flex>
        )}

        {error && (
          <Text role="alert" color="red.600">
            {t("xminsOverrides.error", { detail: error.message })}
          </Text>
        )}

        {!isLoading && !error && (
          <Table.ScrollArea borderWidth="1px" borderRadius="md">
            <Table.Root size="sm" striped variant="outline">
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>
                    {t("xminsOverrides.player")}
                  </Table.ColumnHeader>
                  <Table.ColumnHeader>
                    {t("xminsOverrides.minutes")}
                  </Table.ColumnHeader>
                  <Table.ColumnHeader>
                    {t("xminsOverrides.scope")}
                  </Table.ColumnHeader>
                  <Table.ColumnHeader>
                    {t("xminsOverrides.note")}
                  </Table.ColumnHeader>
                  <Table.ColumnHeader>
                    {t("xminsOverrides.actions")}
                  </Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {activeOverrides.map((override) => (
                  <Table.Row key={override.id}>
                    <Table.Cell>
                      <Text fontWeight="medium">
                        {override.player_name ||
                          playerOptions.find(
                            (player) =>
                              player.value === String(override.player_id),
                          )?.label ||
                          `#${override.player_id}`}
                      </Text>
                      {override.team_name && (
                        <Text color="gray.600" fontSize="sm">
                          {override.team_name}
                        </Text>
                      )}
                    </Table.Cell>
                    <Table.Cell>{`${override.override_mins}'`}</Table.Cell>
                    <Table.Cell>
                      {t(
                        override.scope === "all_gws"
                          ? "xminsOverrides.allGameweeksShort"
                          : "xminsOverrides.nextGameweekShort",
                      )}
                    </Table.Cell>
                    <Table.Cell>{override.note || "—"}</Table.Cell>
                    <Table.Cell>
                      <Button
                        type="button"
                        aria-label={t("xminsOverrides.deletePlayer", {
                          player:
                            override.player_name || `#${override.player_id}`,
                        })}
                        variant="ghost"
                        colorPalette="red"
                        loading={
                          deleteMutation.isPending &&
                          deleteMutation.variables === override.player_id
                        }
                        onClick={() =>
                          deleteMutation.mutate(override.player_id)
                        }
                      >
                        ×
                      </Button>
                    </Table.Cell>
                  </Table.Row>
                ))}
                {activeOverrides.length === 0 && (
                  <Table.Row>
                    <Table.Cell colSpan={5}>
                      {t("xminsOverrides.empty")}
                    </Table.Cell>
                  </Table.Row>
                )}
              </Table.Body>
            </Table.Root>
          </Table.ScrollArea>
        )}
      </Stack>
    </Box>
  );
};

export default XMinsOverridesPage;
