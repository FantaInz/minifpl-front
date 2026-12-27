import React from "react";
import PropTypes from "prop-types";
import {
  Button,
  Field as ChakraField,
  Input,
  NativeSelect,
  Text,
} from "@chakra-ui/react";

import { saveLeagueId } from "@/features/mini-league/league-id";

const LeagueSelect = ({
  id,
  label,
  value,
  onChange,
  onLeagueSelect,
  leagues = [],
  isLoading = false,
  error,
  invalid = false,
  errorText,
  placeholder,
  manualPlaceholder,
  manualLabel,
  selectLabel,
  noLeaguesLabel,
}) => {
  const [manualMode, setManualMode] = React.useState(false);

  React.useEffect(() => {
    if (
      !isLoading &&
      value &&
      !leagues.some((league) => String(league.id) === String(value))
    ) {
      setManualMode(true);
    }
    if (!value) {
      setManualMode(false);
    }
  }, [isLoading, leagues, value]);

  const handleChange = (event) => {
    const selectedValue = event.target.value;
    saveLeagueId(selectedValue);
    onChange(event);
    if (!manualMode) {
      onLeagueSelect?.(selectedValue);
    }
  };

  return (
    <ChakraField.Root invalid={invalid} gap={2}>
      <ChakraField.Label htmlFor={id}>{label}</ChakraField.Label>
      {manualMode ? (
        <Input
          id={id}
          type="number"
          min="1"
          step="1"
          value={value || ""}
          onChange={handleChange}
          placeholder={manualPlaceholder}
        />
      ) : (
        <NativeSelect.Root size="sm" width="full">
          <NativeSelect.Field
            id={id}
            value={value || ""}
            onChange={handleChange}
            disabled={isLoading || leagues.length === 0}
          >
            <option value="">{isLoading ? placeholder : noLeaguesLabel}</option>
            {leagues.map((league) => (
              <option key={league.id} value={String(league.id)}>
                {league.name} (#{league.id})
              </option>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      )}
      <Button
        type="button"
        variant="plain"
        size="xs"
        alignSelf="start"
        px={0}
        minH="auto"
        height="auto"
        onClick={() => setManualMode((current) => !current)}
      >
        {manualMode ? selectLabel : manualLabel}
      </Button>
      {error && (
        <Text role="alert" color="red.600" fontSize="sm">
          {error.message}
        </Text>
      )}
      {errorText && <ChakraField.ErrorText>{errorText}</ChakraField.ErrorText>}
    </ChakraField.Root>
  );
};

LeagueSelect.propTypes = {
  id: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onChange: PropTypes.func.isRequired,
  onLeagueSelect: PropTypes.func,
  leagues: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
    }),
  ),
  isLoading: PropTypes.bool,
  error: PropTypes.shape({ message: PropTypes.string }),
  invalid: PropTypes.bool,
  errorText: PropTypes.string,
  placeholder: PropTypes.string.isRequired,
  manualPlaceholder: PropTypes.string.isRequired,
  manualLabel: PropTypes.string.isRequired,
  selectLabel: PropTypes.string.isRequired,
  noLeaguesLabel: PropTypes.string.isRequired,
};

export default LeagueSelect;
