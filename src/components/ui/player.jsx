import React from "react";
import PropTypes from "prop-types";
import { Box, Text, Flex } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";

import TeamShirt from "@/components/ui/team-shirt";
import { getLastName } from "@/utils/get-last-name";
import { Tooltip } from "./tooltip";

const Player = ({
  name,
  webName,
  team,
  position,
  points,
  isCaptain,
  isViceCaptain,
  price,
  fixedExpectedPoints,
}) => {
  const { t } = useTranslation();

  const displayName = webName || getLastName(name);
  const hasVisiblePoints =
    points?.mode === "both"
      ? (points.actual !== undefined && points.actual !== null) ||
        (points.expected !== undefined && points.expected !== null)
      : points?.mode === "live"
        ? points.actual !== undefined && points.actual !== null
        : points?.mode === "actual"
          ? points.actual !== undefined && points.actual !== null
          : points?.mode === "expected" &&
            points.expected !== undefined &&
            points.expected !== null;

  const renderPoints = () => {
    const { actual, expected, mode } = points;
    const formattedExpected =
      fixedExpectedPoints && expected != null ? expected.toFixed(2) : expected;

    if (mode === "live") {
      return (
        <Tooltip showArrow content={t("player.receivedPoints", { actual })}>
          <Box bg="blue.100" color="blue.800" px={2} borderRadius="md">
            <Text
              fontSize={{ base: "xs", sm: "sm", md: "md" }}
              fontWeight="bold"
            >
              {actual}
            </Text>
          </Box>
        </Tooltip>
      );
    }

    if (mode === "both") {
      if (
        actual !== undefined &&
        actual !== null &&
        expected !== undefined &&
        expected !== null
      ) {
        return (
          <Flex
            direction={{ base: "column", sm: "row" }}
            justify="space-between"
            width="100%"
            gap={{ base: 0.5, sm: 1 }}
          >
            <Tooltip showArrow content={t("player.receivedPoints", { actual })}>
              <Box
                bg="green.100"
                color="green.800"
                px={2}
                borderRadius="md"
                flex="1"
                textAlign="center"
              >
                <Text
                  fontSize={{ base: "xs", sm: "sm", md: "md" }}
                  fontWeight="bold"
                >
                  {actual}
                </Text>
              </Box>
            </Tooltip>
            <Tooltip
              showArrow
              content={t("player.expectedPoints", {
                expected: formattedExpected,
              })}
            >
              <Box
                bg="blue.100"
                color="blue.800"
                px={2}
                borderRadius="md"
                flex="1"
                textAlign="center"
              >
                <Text
                  fontSize={{ base: "xs", sm: "sm", md: "md" }}
                  fontWeight="bold"
                >
                  {formattedExpected}
                </Text>
              </Box>
            </Tooltip>
          </Flex>
        );
      } else if (actual !== undefined && actual !== null) {
        return (
          <Tooltip showArrow content={t("player.receivedPoints", { actual })}>
            <Box
              bg="green.100"
              color="green.800"
              px={2}
              borderRadius="md"
              textAlign="center"
            >
              <Text
                fontSize={{ base: "xs", sm: "sm", md: "md" }}
                fontWeight="bold"
              >
                {actual}
              </Text>
            </Box>
          </Tooltip>
        );
      } else if (expected !== undefined && expected !== null) {
        return (
          <Tooltip
            showArrow
            content={t("player.expectedPoints", {
              expected: formattedExpected,
            })}
          >
            <Box
              bg="blue.100"
              color="blue.800"
              px={2}
              borderRadius="md"
              textAlign="center"
            >
              <Text
                fontSize={{ base: "xs", sm: "sm", md: "md" }}
                fontWeight="bold"
              >
                {formattedExpected}
              </Text>
            </Box>
          </Tooltip>
        );
      }
    }

    const tooltipText =
      mode === "actual"
        ? t("player.receivedPoints", { actual })
        : t("player.expectedPoints", { expected: formattedExpected });

    const boxColor = mode === "actual" ? "green.100" : "blue.100";
    const textColor = mode === "actual" ? "green.800" : "blue.800";

    const value = mode === "actual" ? actual : formattedExpected;

    return (
      <Tooltip showArrow content={tooltipText}>
        <Box bg={boxColor} color={textColor} px={2} borderRadius="md">
          <Text fontSize={{ base: "xs", sm: "sm", md: "md" }} fontWeight="bold">
            {value}
          </Text>
        </Box>
      </Tooltip>
    );
  };

  return (
    <Flex
      direction="column"
      align="center"
      width={{ base: "50px", sm: "70px", md: "80px", lg: "100px" }}
      maxW="100px"
    >
      <Box
        boxSize={{ base: "30px", sm: "40px", md: "50px" }}
        position="relative"
      >
        <TeamShirt team={team} position={position} />
        {(isCaptain || isViceCaptain) && (
          <Tooltip
            showArrow
            content={t(isCaptain ? "player.captain" : "player.viceCaptain")}
          >
            <Flex
              position="absolute"
              top="-1"
              right="-1"
              boxSize="20px"
              align="center"
              justify="center"
              borderRadius="full"
              border="1.5px solid white"
              boxShadow="sm"
              bg={isCaptain ? "gray.900" : "gray.600"}
              color="white"
              fontSize="10px"
              fontWeight="bold"
              aria-label={t(
                isCaptain ? "player.captain" : "player.viceCaptain",
              )}
              title={t(isCaptain ? "player.captain" : "player.viceCaptain")}
            >
              {isCaptain ? "C" : "V"}
            </Flex>
          </Tooltip>
        )}
      </Box>
      <Box
        py={[0, 1]}
        bg="white"
        borderRadius="md"
        textAlign="center"
        width="100%"
      >
        <Text
          fontWeight="bold"
          fontSize={{ base: "xs", sm: "sm", md: "md" }}
          whiteSpace="nowrap"
          textOverflow="ellipsis"
          overflow="hidden"
          title={displayName}
        >
          {displayName}
        </Text>
        {price != null && <Text fontSize="xs">{(price / 10).toFixed(1)}M</Text>}

        {hasVisiblePoints && (
          <>
            <Box my={[0, 1]} borderBottom="1px solid black" width="100%" />
            <Flex justify="center">{renderPoints()}</Flex>
          </>
        )}
      </Box>
    </Flex>
  );
};

Player.propTypes = {
  name: PropTypes.string.isRequired,
  webName: PropTypes.string,
  team: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
      code: PropTypes.string,
      short_name: PropTypes.string,
      name: PropTypes.string,
    }),
  ]).isRequired,
  position: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  isCaptain: PropTypes.bool,
  isViceCaptain: PropTypes.bool,
  fixedExpectedPoints: PropTypes.bool,
  price: PropTypes.number,
  points: PropTypes.shape({
    actual: PropTypes.number,
    expected: PropTypes.number,
    mode: PropTypes.oneOf(["actual", "expected", "both", "live"]),
  }),
};

export default Player;
