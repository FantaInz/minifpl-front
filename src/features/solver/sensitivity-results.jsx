import React from "react";
import PropTypes from "prop-types";
import {
  Badge,
  Box,
  Flex,
  Heading,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

const StabilityEntries = ({ entries, runs, highlight = false }) => {
  const { t } = useTranslation();

  if (!entries.length) {
    return <Text color="gray.600">{t("solverForm.sensitivityNoResults")}</Text>;
  }

  return (
    <Stack gap={2}>
      {entries.map((entry) => {
        const percentage = Math.round(entry.frequency * 100);
        const isCertain = highlight && percentage >= 80;
        const isBorderline = highlight && percentage < 50;

        return (
          <Box key={entry.player_id}>
            <Flex justify="space-between" align="center" gap={2} mb={1}>
              <Flex align="center" gap={2} minWidth={0}>
                <Text
                  overflow="hidden"
                  textOverflow="ellipsis"
                  whiteSpace="nowrap"
                >
                  {entry.name}
                </Text>
                {isCertain && (
                  <Badge colorPalette="green">
                    {t("solverForm.sensitivityCertain")}
                  </Badge>
                )}
                {isBorderline && (
                  <Badge colorPalette="orange">
                    {t("solverForm.sensitivityBorderline")}
                  </Badge>
                )}
              </Flex>
              <Text flexShrink={0} fontSize="sm">
                {percentage}% ({entry.count}/{runs})
              </Text>
            </Flex>
            <Box
              role="progressbar"
              aria-label={entry.name}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
              height="1.5"
              borderRadius="full"
              bg="gray.100"
            >
              <Box
                height="full"
                width={`${percentage}%`}
                borderRadius="full"
                bg={
                  isCertain
                    ? "green.500"
                    : isBorderline
                      ? "orange.400"
                      : "blue.500"
                }
              />
            </Box>
          </Box>
        );
      })}
    </Stack>
  );
};

StabilityEntries.propTypes = {
  entries: PropTypes.arrayOf(
    PropTypes.shape({
      player_id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      count: PropTypes.number.isRequired,
      frequency: PropTypes.number.isRequired,
    }),
  ).isRequired,
  runs: PropTypes.number.isRequired,
  highlight: PropTypes.bool,
};

const SensitivityResults = ({ result }) => {
  const { t } = useTranslation();
  const summary = result.objective_summary;

  return (
    <Box
      mt={6}
      p={4}
      borderWidth="1px"
      borderRadius="lg"
      bg="gray.50"
      aria-label={t("solverForm.sensitivityResults")}
    >
      <Heading size="md" mb={4}>
        {t("solverForm.sensitivityResults")}
      </Heading>

      <SimpleGrid columns={{ base: 1, md: 2 }} gap={4}>
        <Box>
          <Heading size="sm" mb={2}>
            {t("solverForm.sensitivityPoints")}
          </Heading>
          <SimpleGrid columns={2} gap={2} fontSize="sm">
            <Text>{t("solverForm.sensitivityBaseline")}</Text>
            <Text textAlign="end">{summary.baseline_points.toFixed(2)}</Text>
            <Text>{t("solverForm.sensitivityMean")}</Text>
            <Text textAlign="end">{summary.mean_points.toFixed(2)}</Text>
            <Text>{t("solverForm.sensitivityRange")}</Text>
            <Text textAlign="end">
              {summary.min_points.toFixed(2)}–{summary.max_points.toFixed(2)}
            </Text>
            <Text>{t("solverForm.sensitivityDeviation")}</Text>
            <Text textAlign="end">{summary.std_points.toFixed(2)}</Text>
          </SimpleGrid>
        </Box>

        <Box>
          <Heading size="sm" mb={2}>
            {t("solverForm.sensitivityCaptain")}
          </Heading>
          <StabilityEntries
            entries={result.captain_stability}
            runs={result.n_runs}
          />
        </Box>

        <Box>
          <Heading size="sm" mb={2}>
            {t("solverForm.sensitivityTransfers")}
          </Heading>
          <SimpleGrid columns={{ base: 1, sm: 2 }} gap={4}>
            <Box>
              <Text fontWeight="semibold" fontSize="sm" mb={2}>
                {t("solverForm.sensitivityIn")}
              </Text>
              <StabilityEntries
                entries={result.transfers_in_stability}
                runs={result.n_runs}
              />
            </Box>
            <Box>
              <Text fontWeight="semibold" fontSize="sm" mb={2}>
                {t("solverForm.sensitivityOut")}
              </Text>
              <StabilityEntries
                entries={result.transfers_out_stability}
                runs={result.n_runs}
              />
            </Box>
          </SimpleGrid>
        </Box>

        <Box>
          <Heading size="sm" mb={2}>
            {t("solverForm.sensitivityStartingXi")}
          </Heading>
          <StabilityEntries
            entries={result.starting_xi_stability}
            runs={result.n_runs}
            highlight
          />
        </Box>
      </SimpleGrid>
    </Box>
  );
};

SensitivityResults.propTypes = {
  result: PropTypes.shape({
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
  }).isRequired,
};

export default SensitivityResults;
