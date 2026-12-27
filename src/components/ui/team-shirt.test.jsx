import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TeamShirt from "./team-shirt";

describe("TeamShirt", () => {
  it("renders a smooth goalkeeper shirt without stripes or a pattern", () => {
    const { container } = render(
      <TeamShirt team="Brighton" position="Goalkeeper" />,
    );

    expect(container.querySelector("pattern")).not.toBeInTheDocument();
    expect(container.querySelector("rect[clip-path]")).not.toBeInTheDocument();
    expect(
      [...container.querySelectorAll("[stroke-width]")].every(
        (path) => Number(path.getAttribute("stroke-width")) <= 0.75,
      ),
    ).toBe(true);
  });

  it("clips outfield stripes to the body shape", () => {
    const { container } = render(<TeamShirt team="Brentford" />);

    expect(container.querySelector("pattern")).toBeInTheDocument();
    expect(container.querySelector("rect[clip-path]")).toBeInTheDocument();
  });
});
