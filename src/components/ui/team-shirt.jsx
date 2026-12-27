import React from "react";
import PropTypes from "prop-types";
import { getTeamKit } from "@/utils/team-kits";

const SHIRT_PATH =
  "M46.682 6.95C46.007 6.275 44.869 5.803 43.914 5.803h-5.818c-.134 0-1.318.04-1.516 1.438-.02.14-.05.351-.121.56-.473 1.384-2.979 2.815-6.353 2.815s-5.88-1.432-6.353-2.815c-.408-1.194-1.446-1.997-2.584-1.997h-5.397c-.627 0-.627 0-6.953 6.322l-8.086 8.082C.261 20.68.001 21.308 0 21.975c0 .669.259 1.297.732 1.77l7.714 7.716c.944.945 2.59.945 3.536 0l2.289-2.29v23.2c0 1.379 1.122 2.5 2.5 2.5h26.854c1.378 0 2.5-1.121 2.5-2.5V28.892l2.568 2.568c.944.945 2.591.945 3.535 0l7.714-7.716c.472-.472.732-1.1.732-1.768s-.26-1.296-.732-1.767L46.682 6.95Z";
const BODY_PATH =
  "M16.351 8.609c0 5.377 0 10.753 0 16.13.141.135.3.255.406.422.13.18.213.388.308.587.013 8.673.027 17.346.04 26.019h26.087c.013-8.821.026-17.642.04-26.462.162-.272.309-.562.547-.777l.242-.19V8.458l-4.874.004c-.173.376-.321.767-.55 1.115-.483.752-1.159 1.363-1.896 1.86-.582.392-1.21.712-1.863.969l-.16.061c-.403.151-.814.277-1.23.384-.288.074-.593.14-.891.194l-.461.075c-.315.046-.644.082-.962.106-.279.021-.557.034-.833.038-.465.008-.922-.007-1.386-.044-.449-.036-.913-.096-1.352-.174-.44-.079-.87-.178-1.295-.298-.283-.081-.584-.178-.859-.279-.279-.102-.551-.214-.817-.337-.998-.459-1.906-1.05-2.618-1.839-.407-.45-.74-.971-.958-1.538l-.128-.311-4.576-.001v.152Z";
const LEFT_SLEEVE_PATHS = [
  "M122.152 298.015 75.779 252.788l66.695-66.631c36.683-36.647 67.253-66.856 67.934-67.131.987-.399 1.239 20.188 1.239 100.974v101.474l-4.174-.938c-9.624-2.162-16.736 1.1-29.531 13.546l-9.418 9.161z",
  "m87.965 332.327-45.845-45.853 11.761-11.731 11.762-11.731 45.989 44.733c25.294 24.603 46.102 45.059 46.241 45.457.138.398-5.219 6.181-11.905 12.851l-12.157 12.127z",
];
const RIGHT_SLEEVE_PATHS = [
  "m619.071 333.062c-13.685-13.738-18.125-16.333-27.94-16.333h-6.745V216.605c0-55.068.336-100.124.746-100.124s31.809 31.115 69.775 69.145l69.028 69.145-45.961 44.602c-25.278 24.532-46.311 44.719-46.738 44.862-.428.143-5.902-4.885-12.166-11.173z",
  "m652.778 366.711-11.39-11.492 24.287-23.794c13.358-13.087 34.24-33.427 46.405-45.201l22.118-21.407 10.843 10.843 10.843 10.843-45.858 45.85-45.858 45.85z",
];

const TeamShirt = ({ team, position }) => {
  const kit = getTeamKit(team);
  const instanceId = React.useId().replace(/:/g, "");
  const shirtClipId = `shirt-clip-${instanceId}`;
  const bodyClipId = `shirt-body-${instanceId}`;
  const patternId = `shirt-pattern-${instanceId}`;
  const goalkeeper = position === "Goalkeeper";
  const shirtColor = goalkeeper ? kit.goalkeeper : kit.primary;
  const stripeColor = goalkeeper ? null : kit.stripe;

  return (
    <svg
      viewBox="0 0 60.674 60.674"
      role="img"
      aria-label={`${kit.name} ${goalkeeper ? "goalkeeper " : ""}shirt`}
      width="100%"
      height="100%"
    >
      <defs>
        <clipPath id={shirtClipId}>
          <path d={SHIRT_PATH} />
        </clipPath>
        <clipPath id={bodyClipId}>
          <path d={BODY_PATH} />
        </clipPath>
        {stripeColor && (
          <pattern
            id={patternId}
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
          >
            <rect width="10" height="10" fill={shirtColor} />
            <rect width="4" height="10" fill={stripeColor} />
          </pattern>
        )}
      </defs>
      <path d={SHIRT_PATH} fill={shirtColor} />
      {stripeColor && (
        <rect
          x="0"
          y="0"
          width="60.674"
          height="60.674"
          fill={`url(#${patternId})`}
          clipPath={`url(#${bodyClipId})`}
        />
      )}
      <g clipPath={`url(#${shirtClipId})`} fill={kit.sleeves}>
        {LEFT_SLEEVE_PATHS.map((path) => (
          <path key={path} d={path} transform="scale(0.0758425)" />
        ))}
        {RIGHT_SLEEVE_PATHS.map((path) => (
          <path key={path} d={path} transform="scale(0.0758425)" />
        ))}
      </g>
      <path
        d="M24.8 8.5c.9 3.7 3.1 5.3 5.4 5.3s4.5-1.6 5.4-5.3"
        fill="none"
        stroke={kit.accent}
        strokeWidth="0.75"
      />
      <path
        d={SHIRT_PATH}
        fill="none"
        stroke="#17202A"
        strokeOpacity="0.18"
        strokeWidth="0.4"
        strokeLinejoin="round"
      />
    </svg>
  );
};

TeamShirt.propTypes = {
  team: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.shape({
      code: PropTypes.string,
      short_name: PropTypes.string,
      name: PropTypes.string,
    }),
  ]),
  position: PropTypes.string,
};

export default TeamShirt;
