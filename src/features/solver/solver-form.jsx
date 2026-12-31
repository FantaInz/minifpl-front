import React from "react";
import PropTypes from "prop-types";
import {
  Badge,
  Box,
  Collapsible,
  Flex,
  Input,
  Link as ChakraLink,
  NativeSelect,
  SimpleGrid,
  Stack,
  Table,
  Text,
  VisuallyHidden,
} from "@chakra-ui/react";
import { useForm, Controller } from "react-hook-form";
import { useTranslation } from "react-i18next";
import Select from "react-select";
import { Link } from "react-router-dom";
import { LuChevronDown } from "react-icons/lu";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import customStyles from "@/config/select-styles";
import { DataListItem, DataListRoot } from "@/components/ui/data-list";
import { usePlayers } from "@/features/search/api/search-players";
import { useRecommendChips } from "@/features/solver/api/recommend-chips";
import { useUserLeagues } from "@/features/mini-league/api/get-user-leagues";
import LeagueSelect from "@/features/mini-league/league-select";
import { getStoredLeagueId } from "@/features/mini-league/league-id";
import { paths } from "@/config/paths";
import { useXminsOverrides } from "@/features/xmins-overrides/api/xmins-overrides";
import SensitivityResults from "@/features/solver/sensitivity-results";
import { Tooltip } from "@/components/ui/tooltip";

const CHIPS = [
  { key: "wildcard", code: "WC" },
  { key: "freehit", code: "FH" },
  { key: "bboost", code: "BB" },
  { key: "3xc", code: "TC" },
];

const SOLVER_SETUP_KEY = "minifpl_solver_last_setup_v1";

const getDefaultValues = () => {
  let leagueId = "";
  try {
    leagueId = getStoredLeagueId();
  } catch (error) {
    console.warn("Could not read the saved league ID", error);
  }
  return {
    planName: "",
    league_id: leagueId,
    gameweeks: null,
    max_transfers_per_gw: {},
    playersToKeep: [],
    playersToAvoid: [],
    teamsToAvoid: [],
    use_xmins_overrides: true,
    differential_weight: 0,
    mini_league_top_n: 5,
  };
};

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const inHorizon = (gameweek, firstGameweek, weeks) =>
  /^\d+$/.test(gameweek) &&
  Number(gameweek) >= firstGameweek &&
  Number(gameweek) < firstGameweek + weeks;

const normalizeSetup = (setup, defaults, lastUpdate) => {
  const saved = isRecord(setup) ? setup : {};
  const values = isRecord(saved.values) ? saved.values : {};
  const maxWeeks = Math.max(0, Math.min(5, 38 - Number(lastUpdate || 0)));
  const savedWeeks = Number(values.gameweeks?.value);
  const weeks =
    Number.isInteger(savedWeeks) && savedWeeks >= 1
      ? Math.min(savedWeeks, maxWeeks)
      : 0;
  const firstGameweek = Number(lastUpdate || 0) + 1;
  const filterWeeks = (record, validValue) =>
    Object.fromEntries(
      Object.entries(isRecord(record) ? record : {}).filter(
        ([gameweek, value]) =>
          inHorizon(gameweek, firstGameweek, weeks) && validValue(value),
      ),
    );
  const options = (value) =>
    Array.isArray(value)
      ? value.filter(
          (option) =>
            isRecord(option) &&
            typeof option.label === "string" &&
            (typeof option.value === "string" ||
              typeof option.value === "number"),
        )
      : [];

  return {
    values: {
      ...defaults,
      planName:
        typeof values.planName === "string"
          ? values.planName
          : defaults.planName,
      league_id:
        typeof values.league_id === "string"
          ? values.league_id
          : defaults.league_id,
      gameweeks: weeks ? { label: String(weeks), value: String(weeks) } : null,
      max_transfers_per_gw: filterWeeks(
        values.max_transfers_per_gw,
        (value) => Number.isInteger(value) && value >= 0,
      ),
      playersToKeep: options(values.playersToKeep),
      playersToAvoid: options(values.playersToAvoid),
      teamsToAvoid: options(values.teamsToAvoid),
      use_xmins_overrides:
        typeof values.use_xmins_overrides === "boolean"
          ? values.use_xmins_overrides
          : defaults.use_xmins_overrides,
      differential_weight:
        typeof values.differential_weight === "number" &&
        Number.isFinite(values.differential_weight)
          ? values.differential_weight
          : defaults.differential_weight,
      mini_league_top_n:
        typeof values.mini_league_top_n === "number" &&
        Number.isFinite(values.mini_league_top_n)
          ? values.mini_league_top_n
          : defaults.mini_league_top_n,
    },
    plannedChips: filterWeeks(saved.plannedChips, (chip) =>
      CHIPS.some(({ key }) => key === chip),
    ),
  };
};

const loadSolverSetup = (defaults, lastUpdate) => {
  try {
    return normalizeSetup(
      JSON.parse(localStorage.getItem(SOLVER_SETUP_KEY)),
      defaults,
      lastUpdate,
    );
  } catch (error) {
    console.warn("Could not load the saved solver setup", error);
    return normalizeSetup(null, defaults, lastUpdate);
  }
};

const FormSection = ({ title, summary, children }) => (
  <Collapsible.Root>
    <Collapsible.Trigger
      type="button"
      width="full"
      borderWidth="1px"
      borderColor="gray.200"
      borderRadius="md"
      px={3}
      py={2}
      textAlign="start"
    >
      <Flex align="center" justify="space-between" gap={3}>
        <Text fontWeight="semibold">{title}</Text>
        <Flex align="center" gap={2}>
          <Text color="gray.600" fontSize="sm">
            {summary}
          </Text>
          <LuChevronDown />
        </Flex>
      </Flex>
    </Collapsible.Trigger>
    <Collapsible.Content>
      <Box pt={3}>{children}</Box>
    </Collapsible.Content>
  </Collapsible.Root>
);

FormSection.propTypes = {
  title: PropTypes.string.isRequired,
  summary: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

const FieldInfo = ({ id, label, content }) => {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <VisuallyHidden id={id}>{content}</VisuallyHidden>
      <Tooltip
        portalled
        open={open}
        onOpenChange={(details) => setOpen(details.open)}
        closeOnClick={false}
        closeOnPointerDown={false}
        content={content}
        positioning={{ placement: "top" }}
        contentProps={{ maxWidth: "min(280px, 80vw)" }}
      >
        <Box
          as="button"
          type="button"
          aria-label={label}
          aria-describedby={id}
          onClick={() => setOpen(true)}
          borderWidth="1px"
          borderRadius="full"
          width="20px"
          height="20px"
          fontSize="xs"
          fontWeight="bold"
        >
          ?
        </Box>
      </Tooltip>
    </>
  );
};

FieldInfo.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  content: PropTypes.string.isRequired,
};

const SolverForm = ({
  freeTransfers,
  budget,
  teamId,
  teamName,
  lastUpdate,
  chipStatus,
  chipStatusError,
  isChipStatusLoading,
  onSubmit,
  onSensitivityCheck,
  isSensitivityLoading,
  sensitivityError,
  sensitivityResult,
}) => {
  const { t } = useTranslation();
  const [defaults] = React.useState(getDefaultValues);
  const [initialSetup] = React.useState(() =>
    loadSolverSetup(defaults, lastUpdate),
  );
  const [plannedChips, setPlannedChips] = React.useState(
    initialSetup.plannedChips,
  );
  const parsedTeamId = Number(teamId);
  const userEntryId =
    Number.isInteger(parsedTeamId) && parsedTeamId > 0
      ? parsedTeamId
      : undefined;
  const {
    data: userLeagues,
    isLoading: isUserLeaguesLoading,
    error: userLeaguesError,
  } = useUserLeagues(userEntryId);
  const {
    data,
    isLoading: isPlayersLoading,
    error: playersError,
  } = usePlayers({
    pageSize: 1000,
    pageNumber: 0,
    SortPoints: null,
  });
  const { data: xminsOverrides } = useXminsOverrides();

  const suggestions = data?.players
    ? data.players.map((player) => ({
        label: player.name,
        value: player.id.toString(),
      }))
    : [];
  const teamOptions = Array.from(
    new Map(
      (data?.players || [])
        .filter((player) => player.team?.id != null && player.team?.name)
        .map((player) => [
          player.team.id,
          { label: player.team.name, value: player.team.id },
        ]),
    ).values(),
  ).sort((a, b) => a.label.localeCompare(b.label));

  const gameweeksOptions = Array.from(
    { length: Math.max(0, Math.min(5, 38 - Number(lastUpdate || 0))) },
    (_, i) => ({
      label: `${i + 1}`,
      value: `${i + 1}`,
    }),
  );

  const items = [
    { label: t("solverForm.teamId"), value: teamId },
    { label: t("solverForm.teamName"), value: teamName },
    { label: t("solverForm.budget"), value: `${budget} mln` },
    { label: t("solverForm.freeTransfers"), value: freeTransfers },
  ];

  const {
    register,
    handleSubmit,
    control,
    watch,
    getValues,
    trigger,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: initialSetup.values,
  });
  const chipRecommendation = useRecommendChips();
  const selectedWeeks = Number(watch("gameweeks")?.value || 0);
  const transferCaps = watch("max_transfers_per_gw") || {};
  const playersToKeep = watch("playersToKeep") || [];
  const playersToAvoid = watch("playersToAvoid") || [];
  const teamsToAvoid = watch("teamsToAvoid") || [];
  const currentGameweek = Number(lastUpdate || 1);
  const firstGameweek = Number(lastUpdate || 0) + 1;
  const plannedGameweeks = Array.from(
    { length: selectedWeeks },
    (_, index) => firstGameweek + index,
  );
  const transferLimitCount = plannedGameweeks.filter((gameweek) => {
    const value = transferCaps[gameweek];
    return (
      value !== "" &&
      value !== undefined &&
      value !== null &&
      Number.isFinite(Number(value))
    );
  }).length;

  const getSolverPayload = (data) => {
    const lastGameweek = firstGameweek + Number(data.gameweeks.value) - 1;
    const leagueId = data.league_id?.trim()
      ? Number(data.league_id)
      : undefined;
    const mappedData = {
      planName: data.planName,
      weeks: Number(data.gameweeks.value),
      must_have: data.playersToKeep?.map((player) => player.value - 1) || [],
      cant_have: data.playersToAvoid?.map((player) => player.value - 1) || [],
      excluded_teams: data.teamsToAvoid?.map((team) => team.value) || [],
      max_transfers_per_gw: Object.fromEntries(
        plannedGameweeks
          .filter((gameweek) =>
            Number.isFinite(data.max_transfers_per_gw?.[gameweek]),
          )
          .map((gameweek) => [gameweek, data.max_transfers_per_gw[gameweek]]),
      ),
      differential_weight: data.differential_weight,
      mini_league_top_n: data.mini_league_top_n,
      use_xmins_overrides: data.use_xmins_overrides !== false,
      planned_chips: Object.fromEntries(
        Object.entries(plannedChips).filter(
          ([gameweek, chip]) =>
            chip &&
            Number(gameweek) >= firstGameweek &&
            Number(gameweek) <= lastGameweek,
        ),
      ),
    };

    if (Number.isInteger(leagueId) && leagueId > 0) {
      mappedData.mini_league_id = leagueId;
    }

    return mappedData;
  };

  const onFormSubmit = (data) => {
    try {
      localStorage.setItem(
        SOLVER_SETUP_KEY,
        JSON.stringify(
          normalizeSetup({ values: data, plannedChips }, defaults, lastUpdate),
        ),
      );
    } catch (error) {
      console.warn("Could not save the solver setup", error);
    }
    onSubmit(getSolverPayload(data));
  };
  const onSensitivitySubmit = (data) =>
    onSensitivityCheck(getSolverPayload(data));

  const resetSetup = () => {
    try {
      localStorage.removeItem(SOLVER_SETUP_KEY);
    } catch (error) {
      console.warn("Could not remove the saved solver setup", error);
    }
    reset(defaults);
    setPlannedChips({});
  };

  const handleRecommendChips = async () => {
    if (!(await trigger("gameweeks"))) {
      return;
    }

    const values = getValues();
    chipRecommendation.mutate({
      squadId: teamId,
      data: {
        weeks: Number(values.gameweeks.value),
        must_have:
          values.playersToKeep?.map((player) => player.value - 1) || [],
        cant_have:
          values.playersToAvoid?.map((player) => player.value - 1) || [],
        sell_prices: {},
      },
    });
  };

  const applyRecommendation = (recommendation) => {
    const gameweek = Number(recommendation.gameweek);
    if (!plannedGameweeks.includes(gameweek)) {
      setError("gameweeks", {
        message: t("solverForm.recommendationOutsideHorizon"),
      });
      return;
    }

    setPlannedChips((current) => {
      const sameHalf = gameweek <= 19;
      const next = Object.fromEntries(
        Object.entries(current).filter(
          ([plannedGameweek, chip]) =>
            Number(plannedGameweek) !== gameweek &&
            !(
              chip === recommendation.chip &&
              Number(plannedGameweek) <= 19 === sameHalf
            ),
        ),
      );
      next[gameweek] = recommendation.chip;
      return next;
    });
  };

  const recommendationByChip = chipRecommendation.data?.best_by_chip || {};
  return (
    <Box
      p={8}
      borderWidth={1}
      borderRadius="lg"
      boxShadow="lg"
      bg="white"
      width={{ base: "100%", md: "90%" }}
    >
      <DataListRoot orientation="horizontal" divideY="1px" size="lg">
        {items.map((item) => (
          <DataListItem
            pt="5"
            grow
            key={item.value}
            label={item.label}
            value={item.value}
          />
        ))}
      </DataListRoot>

      <form onSubmit={handleSubmit(onFormSubmit)}>
        <Stack spacing={4} mt={6}>
          <Field
            label={t("solverForm.planName")}
            invalid={!!errors.planName}
            errorText={errors.planName?.message}
          >
            <Input
              placeholder={t("solverForm.planNamePlaceholder")}
              width={{ base: "100%", md: "50%" }}
              {...register("planName", {
                required: t("solverForm.planNameRequired"),
                minLength: {
                  value: 3,
                  message: t("solverForm.planNameMinLength"),
                },
              })}
            />
          </Field>

          <Field
            invalid={!!errors.gameweeks}
            errorText={errors.gameweeks?.message}
          >
            <label htmlFor="solver-gameweeks">
              {t("solverForm.gameweeks")}
            </label>
            <Controller
              name="gameweeks"
              control={control}
              rules={{
                required: t("solverForm.gameweeksRequired"),
              }}
              render={({ field }) => (
                <Select
                  {...field}
                  inputId="solver-gameweeks"
                  options={gameweeksOptions}
                  placeholder={t("solverForm.gameweeksPlaceholder")}
                  styles={customStyles({
                    minWidth: "200px",
                    fontSize: "0.875rem",
                  })}
                />
              )}
            />
          </Field>

          <FormSection
            title={t("solverForm.transferLimitsTitle")}
            summary={
              transferLimitCount
                ? t("solverForm.transferLimitsSummary", {
                    count: transferLimitCount,
                  })
                : t("solverForm.noTransferLimit")
            }
          >
            <Flex wrap="wrap" align="end" gap={3}>
              {plannedGameweeks.map((gameweek) => (
                <Field key={gameweek}>
                  <label
                    htmlFor={`max-transfers-${gameweek}`}
                    title={t("solverForm.maxTransfersPerGw", { gameweek })}
                  >
                    {t("solverForm.planChipGameweek", { gameweek })}
                  </label>
                  <Input
                    id={`max-transfers-${gameweek}`}
                    data-testid={`max-transfers-${gameweek}`}
                    aria-label={t("solverForm.maxTransfersPerGw", {
                      gameweek,
                    })}
                    type="number"
                    min="0"
                    step="1"
                    width="76px"
                    placeholder="—"
                    {...register(`max_transfers_per_gw.${gameweek}`, {
                      valueAsNumber: true,
                      min: 0,
                    })}
                  />
                </Field>
              ))}
            </Flex>
            <Text color="gray.600" fontSize="sm" mt={2}>
              {t("solverForm.transferLimitHint")}
            </Text>
          </FormSection>

          <FormSection
            title={t("solverForm.miniLeagueStrategyTitle")}
            summary={t("solverForm.differentialSummary", {
              weight: Number(watch("differential_weight") || 0).toFixed(2),
            })}
          >
            <Stack gap={3}>
              <Controller
                name="league_id"
                control={control}
                rules={{
                  validate: (value) =>
                    (!value &&
                      Number(getValues("differential_weight")) === 0) ||
                    (Number.isInteger(Number(value)) && Number(value) > 0) ||
                    t("solverForm.invalidLeagueId"),
                }}
                render={({ field }) => (
                  <LeagueSelect
                    id="solver-league-id"
                    label={t("solverForm.leagueId")}
                    value={field.value || ""}
                    onChange={field.onChange}
                    leagues={userLeagues || []}
                    isLoading={isUserLeaguesLoading}
                    error={userLeaguesError}
                    invalid={!!errors.league_id}
                    errorText={errors.league_id?.message}
                    placeholder={t("solverForm.loadingLeagues")}
                    manualPlaceholder={t("solverForm.leagueIdPlaceholder")}
                    manualLabel={t("solverForm.manualLeagueId")}
                    selectLabel={t("solverForm.selectLeague")}
                    noLeaguesLabel={t("solverForm.noPrivateLeagues")}
                  />
                )}
              />
              <SimpleGrid columns={{ base: 1, md: 2 }} gap={3}>
                <Field
                  invalid={!!errors.differential_weight}
                  errorText={errors.differential_weight?.message}
                >
                  <Flex align="center" gap={2}>
                    <label htmlFor="solver-differential-weight">
                      {t("solverForm.differentialWeight")}
                    </label>
                    <FieldInfo
                      id="differential-weight-info"
                      label={t("solverForm.differentialWeightInfoLabel")}
                      content={t("solverForm.differentialWeightInfo")}
                    />
                  </Flex>
                  <Input
                    id="solver-differential-weight"
                    type="number"
                    min="0"
                    max="0.5"
                    step="0.05"
                    {...register("differential_weight", {
                      valueAsNumber: true,
                      validate: (value) =>
                        (Number.isFinite(value) &&
                          value >= 0 &&
                          value <= 0.5 &&
                          Math.abs(value * 20 - Math.round(value * 20)) <
                            1e-8) ||
                        t("solverForm.invalidDifferentialWeight"),
                    })}
                  />
                </Field>
                <Field
                  invalid={!!errors.mini_league_top_n}
                  errorText={errors.mini_league_top_n?.message}
                >
                  <Flex align="center" gap={2}>
                    <label htmlFor="solver-mini-league-top-n">
                      {t("solverForm.differentialTopN")}
                    </label>
                    <FieldInfo
                      id="differential-top-n-info"
                      label={t("solverForm.differentialTopNInfoLabel")}
                      content={t("solverForm.differentialTopNInfo")}
                    />
                  </Flex>
                  <Input
                    id="solver-mini-league-top-n"
                    type="number"
                    min="1"
                    max="20"
                    step="1"
                    {...register("mini_league_top_n", {
                      valueAsNumber: true,
                      validate: (value) =>
                        (Number.isInteger(value) &&
                          value >= 1 &&
                          value <= 20) ||
                        t("solverForm.invalidDifferentialTopN"),
                    })}
                  />
                </Field>
              </SimpleGrid>
            </Stack>
          </FormSection>

          <Box>
            <Text fontWeight="semibold" mb={2}>
              {t("solverForm.chipStatusTitle")}
            </Text>
            {chipStatusError ? (
              <Text role="alert" color="red.600">
                {t("solverForm.chipStatusError", {
                  detail: chipStatusError.message,
                })}
              </Text>
            ) : isChipStatusLoading ? (
              <Text>{t("solverForm.chipStatusLoading")}</Text>
            ) : (
              <>
                {currentGameweek <= 19 && (
                  <Text
                    bg="gray.50"
                    borderWidth="1px"
                    borderColor="gray.200"
                    borderRadius="md"
                    color="gray.600"
                    fontSize="sm"
                    mb={3}
                    px={3}
                    py={2}
                  >
                    {t("solverForm.chipRenewalNotice")}
                  </Text>
                )}
                <Flex align="center" wrap="wrap" gap={2}>
                  {CHIPS.map(({ key }) => {
                    const status = chipStatus?.[key];
                    const available =
                      currentGameweek <= 19
                        ? status?.available_first_half
                        : status?.available_second_half;
                    const usedGameweek = status?.used_events?.find(
                      (gameweek) =>
                        currentGameweek <= 19 ? gameweek <= 19 : gameweek >= 20,
                    );
                    const statusLabel = available
                      ? t("solverForm.available")
                      : usedGameweek
                        ? t("solverForm.chipUsedGameweek", {
                            gameweek: usedGameweek,
                          })
                        : t("solverForm.unavailable");
                    return (
                      <Flex key={key} align="center" gap={1}>
                        <Text fontSize="sm">{t(`chipNames.${key}`)}</Text>
                        <Badge
                          colorPalette={
                            available
                              ? "green"
                              : usedGameweek
                                ? "gray"
                                : "orange"
                          }
                          variant="subtle"
                        >
                          {statusLabel}
                        </Badge>
                      </Flex>
                    );
                  })}
                </Flex>
              </>
            )}
          </Box>

          <Box>
            <Text fontWeight="semibold" mb={2}>
              {t("solverForm.planChipTitle")}
            </Text>
            <SimpleGrid columns={{ base: 2, md: 3 }} gap={3}>
              {plannedGameweeks.map((gameweek) => (
                <Field key={gameweek}>
                  <label htmlFor={`planned-chip-${gameweek}`}>
                    {t("solverForm.planChipGameweek", { gameweek })}
                  </label>
                  <NativeSelect.Root size="sm" width="full">
                    <NativeSelect.Field
                      id={`planned-chip-${gameweek}`}
                      value={plannedChips[gameweek] || ""}
                      onChange={(event) =>
                        setPlannedChips((current) => ({
                          ...current,
                          [gameweek]: event.target.value,
                        }))
                      }
                    >
                      <option value="">{t("solverForm.noChip")}</option>
                      {CHIPS.map(({ key, code }) => {
                        const status = chipStatus?.[key];
                        const available =
                          gameweek <= 19
                            ? status?.available_first_half
                            : status?.available_second_half;
                        const usedElsewhereInHalf = Object.entries(
                          plannedChips,
                        ).some(
                          ([plannedGameweek, plannedChip]) =>
                            plannedChip === key &&
                            Number(plannedGameweek) !== gameweek &&
                            Number(plannedGameweek) <= 19 === gameweek <= 19,
                        );

                        return (
                          <option
                            key={key}
                            value={key}
                            disabled={!available || usedElsewhereInHalf}
                          >
                            {code} - {t(`chipNames.${key}`)}
                          </option>
                        );
                      })}
                    </NativeSelect.Field>
                    <NativeSelect.Indicator />
                  </NativeSelect.Root>
                </Field>
              ))}
            </SimpleGrid>
          </Box>

          <Box>
            <Button
              type="button"
              colorPalette="blue"
              variant="outline"
              onClick={handleRecommendChips}
              loading={chipRecommendation.isPending}
              disabled={!teamId || !selectedWeeks}
            >
              {t("solverForm.recommendChips")}
            </Button>
            {chipRecommendation.error && (
              <Text role="alert" color="red.600" mt={2}>
                {t("solverForm.recommendationError", {
                  detail: chipRecommendation.error.message,
                })}
              </Text>
            )}
            {chipRecommendation.data && (
              <Table.ScrollArea borderWidth="1px" borderRadius="md" mt={4}>
                <Table.Root size="sm" striped variant="outline">
                  <Table.Header>
                    <Table.Row>
                      <Table.ColumnHeader>
                        {t("solverForm.recommendationChip")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("solverForm.recommendationGameweek")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("solverForm.recommendationGain")}
                      </Table.ColumnHeader>
                      <Table.ColumnHeader>
                        {t("solverForm.recommendationAction")}
                      </Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {CHIPS.map(({ key }) => {
                      const recommendation = recommendationByChip[key];
                      return (
                        <Table.Row key={key}>
                          <Table.Cell>{t(`chipNames.${key}`)}</Table.Cell>
                          <Table.Cell>
                            {recommendation?.gameweek ?? "—"}
                          </Table.Cell>
                          <Table.Cell>
                            {recommendation && (
                              <Badge
                                colorPalette={
                                  Number(recommendation.gain_vs_baseline) >= 0
                                    ? "green"
                                    : "orange"
                                }
                                variant="subtle"
                              >
                                {t("solverForm.recommendationGainBadge", {
                                  gain: `${
                                    Number(recommendation.gain_vs_baseline) >= 0
                                      ? "+"
                                      : ""
                                  }${Number(
                                    recommendation.gain_vs_baseline,
                                  ).toFixed(2)}`,
                                })}
                              </Badge>
                            )}
                            {!recommendation && "—"}
                          </Table.Cell>
                          <Table.Cell>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={!recommendation}
                              onClick={() =>
                                recommendation &&
                                applyRecommendation(recommendation)
                              }
                            >
                              {t("solverForm.applyRecommendation")}
                            </Button>
                          </Table.Cell>
                        </Table.Row>
                      );
                    })}
                  </Table.Body>
                </Table.Root>
                {Object.keys(recommendationByChip).length === 0 && (
                  <Text mt={2}>{t("solverForm.noRecommendations")}</Text>
                )}
              </Table.ScrollArea>
            )}
          </Box>

          <FormSection
            title={t("solverForm.playerRequirementsTitle")}
            summary={t("solverForm.playerRequirementsSummary", {
              required: playersToKeep.length,
              avoided: playersToAvoid.length,
              teams: teamsToAvoid.length,
            })}
          >
            <Stack gap={3}>
              <Field label={t("solverForm.mustHavePlayers")}>
                <Controller
                  name="playersToKeep"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={suggestions}
                      isMulti
                      placeholder={t("solverForm.mustHavePlaceholder")}
                      styles={customStyles({
                        minWidth: "200px",
                        maxWidth: "400px",
                        fontSize: "0.875rem",
                      })}
                    />
                  )}
                />
              </Field>

              <Field label={t("solverForm.avoidPlayers")}>
                <Controller
                  name="playersToAvoid"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      options={suggestions}
                      isMulti
                      placeholder={t("solverForm.avoidPlaceholder")}
                      styles={customStyles({
                        minWidth: "200px",
                        maxWidth: "400px",
                        fontSize: "0.875rem",
                      })}
                    />
                  )}
                />
              </Field>
              <Field>
                <label htmlFor="solver-avoid-teams">
                  {t("solverForm.avoidTeams")}
                </label>
                <Controller
                  name="teamsToAvoid"
                  control={control}
                  render={({ field }) => (
                    <Select
                      {...field}
                      inputId="solver-avoid-teams"
                      options={teamOptions}
                      isMulti
                      isLoading={isPlayersLoading}
                      isDisabled={!!playersError}
                      placeholder={t("solverForm.avoidTeamsPlaceholder")}
                      styles={customStyles({
                        minWidth: "200px",
                        maxWidth: "400px",
                        fontSize: "0.875rem",
                      })}
                    />
                  )}
                />
                <Text color="gray.600" fontSize="sm">
                  {t("solverForm.avoidTeamsHint")}
                </Text>
                {playersError && (
                  <Text role="alert" color="red.600">
                    {t("solverForm.avoidTeamsError")}
                  </Text>
                )}
              </Field>
            </Stack>
          </FormSection>

          <Flex align="center" gap={2} wrap="wrap" fontSize="sm">
            <label
              htmlFor="solver-use-xmins-overrides"
              style={{ display: "flex", alignItems: "center", gap: "8px" }}
            >
              <input
                id="solver-use-xmins-overrides"
                type="checkbox"
                {...register("use_xmins_overrides")}
              />
              {t("solverForm.useXminsOverrides", {
                count: xminsOverrides?.length ?? 0,
              })}
            </label>
            <ChakraLink asChild color="blue.600">
              <Link to={paths.app.xminsOverrides.path}>
                {t("solverForm.manageXminsOverrides")}
              </Link>
            </ChakraLink>
          </Flex>

          <Flex mt={5} justify="center" gap={3} wrap="wrap">
            <Button
              type="submit"
              colorPalette="green"
              width={{ base: "full", md: "auto" }}
            >
              {t("solverForm.submitButton")}
            </Button>
            <Button type="button" variant="outline" onClick={resetSetup}>
              {t("solverForm.resetSettings")}
            </Button>
            {onSensitivityCheck && (
              <Button
                type="button"
                variant="outline"
                colorPalette="blue"
                loading={isSensitivityLoading}
                loadingText={t("solverForm.sensitivityLoading")}
                disabled={isSensitivityLoading}
                onClick={handleSubmit(onSensitivitySubmit)}
              >
                {t("solverForm.sensitivityButton")}
              </Button>
            )}
          </Flex>

          {sensitivityError && (
            <Text color="red.600" role="alert">
              {t("solverForm.sensitivityError", {
                detail: sensitivityError,
              })}
            </Text>
          )}
          {sensitivityResult && (
            <SensitivityResults result={sensitivityResult} />
          )}
        </Stack>
      </form>
    </Box>
  );
};

SolverForm.propTypes = {
  freeTransfers: PropTypes.number.isRequired,
  budget: PropTypes.number.isRequired,
  teamId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  teamName: PropTypes.string.isRequired,
  lastUpdate: PropTypes.number,
  chipStatus: PropTypes.shape({
    wildcard: PropTypes.object,
    freehit: PropTypes.object,
    bboost: PropTypes.object,
    "3xc": PropTypes.object,
  }),
  chipStatusError: PropTypes.shape({
    message: PropTypes.string,
  }),
  isChipStatusLoading: PropTypes.bool,
  onSubmit: PropTypes.func,
  onSensitivityCheck: PropTypes.func,
  isSensitivityLoading: PropTypes.bool,
  sensitivityError: PropTypes.string,
  sensitivityResult: PropTypes.shape({
    captain_stability: PropTypes.array.isRequired,
    transfers_in_stability: PropTypes.array.isRequired,
    transfers_out_stability: PropTypes.array.isRequired,
    starting_xi_stability: PropTypes.array.isRequired,
    objective_summary: PropTypes.shape({
      baseline_points: PropTypes.number.isRequired,
      mean_points: PropTypes.number.isRequired,
      min_points: PropTypes.number.isRequired,
      max_points: PropTypes.number.isRequired,
      std_points: PropTypes.number.isRequired,
    }).isRequired,
    n_runs: PropTypes.number.isRequired,
  }),
};

export default SolverForm;
