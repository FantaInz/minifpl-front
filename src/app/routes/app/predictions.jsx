import React from "react";
import { Box, Flex, Spinner, Text, HStack } from "@chakra-ui/react";

import SearchForm from "@/features/search/search-form";
import { usePlayers } from "@/features/search/api/search-players";
import { useMaxWeek } from "@/features/search/api/get-max-predictions";
import { useUser } from "@/lib/auth";
import { useSquad } from "@/features/solver/api/get-squad";
import { toaster } from "@/components/ui/toaster";
import {
  PaginationItems,
  PaginationNextTrigger,
  PaginationPrevTrigger,
  PaginationRoot,
  PaginationPageText,
} from "@/components/ui/pagination";
import ResultTable from "@/features/search/result-table";
import { useTranslation } from "react-i18next";

const PredictionsPage = () => {
  const { t } = useTranslation();
  const { data: maxWeek, isLoading, error: maxWeekError } = useMaxWeek();
  const { data: user, isLoading: isUserLoading } = useUser();
  const squadId = user?.squad_id;
  const {
    data: squad,
    isLoading: isSquadLoading,
    error: squadError,
  } = useSquad(squadId, { queryConfig: { enabled: !!squadId } });
  const [filters, setFilters] = React.useState(null);
  const [pageNumber, setPageNumber] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(10);
  const [gameweekRange, setGameweekRange] = React.useState({
    startGameweek: null,
    endGameweek: null,
  });

  const {
    data,
    isLoading: isPlayersLoading,
    error: playersError,
  } = usePlayers(filters, { queryConfig: { enabled: !!filters } });

  const handleSearch = (searchData) => {
    const { startGameweek, rangeGameweek, ...rest } = searchData;
    const start = parseInt(startGameweek, 10);
    const range = parseInt(rangeGameweek, 10);
    const endGameweek = Math.min(start + range - 1, maxWeek);

    setPageSize(pageSize);

    const filteredSearchData = {
      ...rest,
      pageNumber: 0,
    };
    setFilters(filteredSearchData);
    setGameweekRange({ startGameweek: start, endGameweek });
    setPageNumber(0);
  };

  const handlePageChange = (page) => {
    const apiPageNumber = page - 1;
    setPageNumber(apiPageNumber);
    setFilters((prevFilters) => ({
      ...prevFilters,
      pageNumber: apiPageNumber,
    }));
  };

  React.useEffect(() => {
    if (maxWeekError) {
      toaster.create({
        title: t("error.title"),
        description: t("error.maxWeekFetch"),
        type: "error",
      });
    }

    if (playersError) {
      toaster.create({
        title: t("error.title"),
        description: t("error.playerFetch"),
        type: "error",
      });
    }
  }, [maxWeekError, playersError]);

  if (isLoading || isUserLoading || (squadId && isSquadLoading)) {
    return (
      <Flex
        height="100vh"
        alignItems="center"
        justifyContent="center"
        flexDirection="column"
      >
        <Spinner size="xl" role="status" />
        <Text mt={4}>{t("loading.data")}</Text>
      </Flex>
    );
  }

  const players = data?.players || [];
  const totalPages = data?.totalPages || 0;
  const nextGameweek =
    Number.isInteger(squad?.lastUpdate) &&
    squad.lastUpdate >= 0 &&
    squad.lastUpdate + 1 <= Math.min(maxWeek, 38)
      ? squad.lastUpdate + 1
      : null;
  return (
    <Flex
      direction={{ base: "column", md: "row" }}
      justifyContent="center"
      alignItems={{ base: "center", md: "flex-start" }}
      p={4}
      gap={6}
    >
      <Box
        p={8}
        borderWidth={1}
        borderRadius="lg"
        boxShadow="lg"
        bg="white"
        width={{ base: "100%", md: "50%" }}
      >
        {!nextGameweek && (
          <Text role="alert" color="orange.700" mb={3}>
            {t(
              squadError
                ? "searchForm.squadError"
                : "searchForm.noUpcomingGameweek",
            )}
          </Text>
        )}
        {maxWeekError ? (
          <Text role="alert" color="red.600">
            {t("error.maxWeekFetch")}
          </Text>
        ) : (
          <SearchForm
            maxWeek={maxWeek}
            nextGameweek={nextGameweek}
            onSubmit={handleSearch}
          />
        )}
      </Box>
      <Box
        p={8}
        borderWidth={1}
        borderRadius="lg"
        boxShadow="lg"
        bg="white"
        width={{ base: "100%", md: "80%" }}
      >
        {isPlayersLoading ? (
          <Flex alignItems="center" justifyContent="center" gap={3}>
            <Spinner role="status" />
            <Text>{t("loading.data")}</Text>
          </Flex>
        ) : players.length > 0 ? (
          <ResultTable
            startGameweek={gameweekRange.startGameweek}
            endGameweek={gameweekRange.endGameweek}
            players={players}
          />
        ) : (
          <Text size="xl" mx="auto">
            {t("search.noResults")}
          </Text>
        )}
        {totalPages > 1 && (
          <Flex justifyContent="center" mt={4}>
            <PaginationRoot
              count={totalPages * pageSize}
              variant="solid"
              pageSize={pageSize}
              page={pageNumber + 1}
              onPageChange={(e) => handlePageChange(e.page)}
              colorPalette="blue"
              siblingCount="1"
            >
              <HStack mt={4}>
                <PaginationPrevTrigger />
                <PaginationItems hideBelow="md" />
                <PaginationPageText hideFrom="md" />
                <PaginationNextTrigger />
              </HStack>
            </PaginationRoot>
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export default PredictionsPage;
