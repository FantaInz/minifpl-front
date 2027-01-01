import React from "react";
import PropTypes from "prop-types";
import { Table } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

const ResultTable = ({ startGameweek, endGameweek, players }) => {
  const { t } = useTranslation();
  const gameweeks = Array.from(
    { length: Math.max(0, endGameweek - startGameweek + 1) },
    (_, index) => startGameweek + index,
  );
  const actualGameweeks = new Set(
    gameweeks.filter((gw) =>
      players.some((player) => {
        const points = player.points?.[gw - 1];
        return (
          points != null && points !== "" && Number.isFinite(Number(points))
        );
      }),
    ),
  );
  const formatMetric = (value) =>
    value != null && value !== "" && Number.isFinite(Number(value))
      ? Number(value).toFixed(2)
      : t("resultTable.noData");

  const renderPointsColumns = () => {
    const columns = [];
    for (const gw of gameweeks) {
      columns.push(
        <Table.ColumnHeader key={`expected-${gw}`}>
          {t("resultTable.expectedPoints", { gw })}
        </Table.ColumnHeader>,
      );
      if (actualGameweeks.has(gw)) {
        columns.push(
          <Table.ColumnHeader key={`actual-${gw}`}>
            {t("resultTable.actualPoints", { gw })}
          </Table.ColumnHeader>,
        );
      }
    }
    return columns;
  };

  const renderPointsCells = (player) => {
    const cells = [];
    for (const gw of gameweeks) {
      const expected = player.expectedPoints?.[gw - 1];
      cells.push(
        <Table.Cell key={`expected-${gw}`}>
          {expected != null &&
          expected !== "" &&
          Number.isFinite(Number(expected))
            ? Number(expected).toFixed(2)
            : t("resultTable.noData")}
        </Table.Cell>,
      );
      if (actualGameweeks.has(gw)) {
        cells.push(
          <Table.Cell key={`actual-${gw}`}>
            {player.points?.[gw - 1] ?? t("resultTable.noData")}
          </Table.Cell>,
        );
      }
    }
    return cells;
  };

  return (
    <Table.ScrollArea borderWidth="1px" maxW="5xl" mx="auto">
      <Table.Root
        size="sm"
        striped
        showColumnBorder
        interactive
        colorPalette="blue"
        stickyHeader
      >
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader>{t("resultTable.player")}</Table.ColumnHeader>
            <Table.ColumnHeader>{t("resultTable.team")}</Table.ColumnHeader>
            <Table.ColumnHeader>{t("resultTable.position")}</Table.ColumnHeader>
            <Table.ColumnHeader>{t("resultTable.price")}</Table.ColumnHeader>
            <Table.ColumnHeader>
              {t("resultTable.availability")}
            </Table.ColumnHeader>
            {renderPointsColumns()}
            <Table.ColumnHeader>{t("resultTable.total")}</Table.ColumnHeader>
            <Table.ColumnHeader>{t("resultTable.value")}</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {players.length > 0 ? (
            players.map((player) => (
              <Table.Row key={player.id}>
                <Table.Cell>{player.name}</Table.Cell>
                <Table.Cell>{player.team.name}</Table.Cell>
                <Table.Cell>
                  {t(`positions.${player.position.toLowerCase()}`, {
                    defaultValue: player.position,
                  })}
                </Table.Cell>
                <Table.Cell>{(player.price / 10).toFixed(1)}</Table.Cell>
                <Table.Cell>
                  {player.availability !== undefined
                    ? `${player.availability}%`
                    : t("resultTable.noData")}
                </Table.Cell>
                {renderPointsCells(player)}
                <Table.Cell>
                  {formatMetric(player.total_predicted_points)}
                </Table.Cell>
                <Table.Cell>
                  {formatMetric(player.points_per_million)}
                </Table.Cell>
              </Table.Row>
            ))
          ) : (
            <Table.Row>
              <Table.Cell> {t("resultTable.noResults")}</Table.Cell>
            </Table.Row>
          )}
        </Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  );
};

ResultTable.propTypes = {
  startGameweek: PropTypes.number.isRequired,
  endGameweek: PropTypes.number.isRequired,
  players: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      team: PropTypes.shape({
        name: PropTypes.string.isRequired,
      }).isRequired,
      position: PropTypes.string.isRequired,
      price: PropTypes.number.isRequired,
      availability: PropTypes.number,
      total_predicted_points: PropTypes.number,
      points_per_million: PropTypes.number,
      expectedPoints: PropTypes.arrayOf(
        PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      ),
      points: PropTypes.arrayOf(PropTypes.number),
    }),
  ).isRequired,
};

export default ResultTable;
