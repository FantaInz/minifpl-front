import React from "react";
import { Box, Heading, List } from "@chakra-ui/react";
import { useTranslation } from "react-i18next";
import {
  AccordionRoot,
  AccordionItem,
  AccordionItemTrigger,
  AccordionItemContent,
} from "@/components/ui/accordion";
import { DataListItem, DataListRoot } from "@/components/ui/data-list";

const PlanDetailsAccordion = ({ planDetails }) => {
  const { t } = useTranslation();
  if (!planDetails) return null;

  return (
    <Box
      p={8}
      borderWidth={1}
      borderRadius="lg"
      boxShadow="lg"
      bg="white"
      width={{ base: "100%", md: "60%" }}
      margin="auto"
      mt="3"
    >
      <Heading size="2xl" mb={6} textAlign="center">
        {t("planDetails.title")}
      </Heading>
      <AccordionRoot multiple="true" collapsible="true">
        {Array.from(
          { length: planDetails.end_gameweek - planDetails.start_gameweek + 1 },
          (_, i) => {
            const gw = planDetails.start_gameweek + i;
            const squad = planDetails.squads[i];
            const transfers = planDetails.transfers[i];
            const transferIn = transfers?.transfer_in || [];
            const transferOut = transfers?.transfer_out || [];
            const inIds = new Set(
              transferIn
                .filter((player) => player.id != null)
                .map((player) => String(player.id)),
            );
            const outIds = new Set(
              transferOut
                .filter((player) => player.id != null)
                .map((player) => String(player.id)),
            );
            const visibleIn = transferIn.filter(
              (player) => player.id == null || !outIds.has(String(player.id)),
            );
            const visibleOut = transferOut.filter(
              (player) => player.id == null || !inIds.has(String(player.id)),
            );
            const chipCode = {
              wildcard: "WC",
              freehit: "FH",
              bboost: "BB",
              "3xc": "TC",
            }[squad?.active_chip];

            return (
              <AccordionItem key={gw} value={`gw-${gw}`}>
                <AccordionItemTrigger>
                  {t("planDetails.gameweek", {
                    gameweek: gw,
                    points: squad?.estimated_points || "??",
                  })}
                  {chipCode && (
                    <Box
                      as="span"
                      aria-label={t("planDetails.activeChip", {
                        chip: t(`chipNames.${squad.active_chip}`),
                      })}
                      title={t(`chipNames.${squad.active_chip}`)}
                      px={2}
                      py={0.5}
                      borderRadius="full"
                      backgroundColor="purple.100"
                      color="purple.900"
                      fontSize="sm"
                      fontWeight="bold"
                    >
                      {chipCode}
                    </Box>
                  )}
                </AccordionItemTrigger>
                <AccordionItemContent>
                  <DataListRoot
                    orientation="horizontal"
                    divideY="0.5px"
                    mx="auto"
                  >
                    <DataListItem
                      pt="4"
                      pb="2"
                      grow
                      label={t("planDetails.captain")}
                      value={
                        squad?.captain?.webName || squad?.captain?.name || "??"
                      }
                    />
                    {squad?.vice_captain && (
                      <DataListItem
                        pt="4"
                        pb="2"
                        grow
                        label={t("planDetails.viceCaptain")}
                        value={
                          squad.vice_captain.webName ||
                          squad.vice_captain.name ||
                          "??"
                        }
                      />
                    )}
                    <DataListItem
                      pt="4"
                      pb="2"
                      label={t("planDetails.transferOut")}
                      grow
                      value={
                        visibleOut.length > 0 ? (
                          <List.Root variant="plain" mt={2}>
                            {visibleOut.map((out, index) => (
                              <List.Item key={index}>{out.name}</List.Item>
                            ))}
                          </List.Root>
                        ) : (
                          t("planDetails.noTransfers")
                        )
                      }
                    />
                    <DataListItem
                      pt="4"
                      pb="2"
                      label={t("planDetails.transferIn")}
                      grow
                      value={
                        visibleIn.length > 0 ? (
                          <List.Root variant="plain" mt={2}>
                            {visibleIn.map((inTransfer, index) => (
                              <List.Item key={index}>
                                {inTransfer.name}
                              </List.Item>
                            ))}
                          </List.Root>
                        ) : (
                          t("planDetails.noTransfers")
                        )
                      }
                    />
                  </DataListRoot>
                </AccordionItemContent>
              </AccordionItem>
            );
          },
        )}
      </AccordionRoot>
    </Box>
  );
};

export default PlanDetailsAccordion;
