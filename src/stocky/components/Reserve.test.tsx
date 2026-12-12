import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import Reserve from "./Reserve";

afterEach(() => vi.unstubAllGlobals());

describe("Reserve (signups closed, the production default)", () => {
  it("renders no inputs and a disabled Opening soon button", () => {
    const { container } = render(<Reserve />);
    expect(container.querySelector("input")).toBeNull();
    expect(screen.getByRole("button", { name: "Opening soon" })).toBeDisabled();
  });
  it("updates the summary when the plan and term change", () => {
    render(<Reserve />);
    fireEvent.click(screen.getByRole("button", { name: "Option selling" }));
    fireEvent.click(screen.getByRole("button", { name: /Yearly/ }));
    expect(screen.getByText("₹479 a month")).toBeInTheDocument();
    expect(screen.getByText(/₹5,748 billed yearly, you save ₹3,840/)).toBeInTheDocument();
  });
});

describe("Reserve with signups open (flag flipped through the test-only prop)", () => {
  const fill = () => {
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Asha Rao" } });
    fireEvent.change(screen.getByLabelText("Mobile number"), { target: { value: "98765 43210" } });
    fireEvent.click(screen.getByLabelText(/Contact me/));
  };

  it("shows inline errors before sending anything", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Reserve open />);
    fireEvent.click(screen.getByRole("button", { name: "Reserve my plan" }));
    expect(await screen.findByText("Enter your name (2 to 80 letters).")).toBeInTheDocument();
    expect(screen.getByText("Enter a 10-digit Indian mobile number.")).toBeInTheDocument();
    expect(screen.getByText("Please agree to be contacted.")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts the chosen plan and term, then shows the success state", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<Reserve open initialPlan="swing" />);
    fireEvent.click(screen.getByRole("button", { name: /Quarterly/ }));
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Reserve my plan" }));
    expect(await screen.findByText(/You are on the founding list/)).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/stocky-signals/reserve");
    expect(JSON.parse(init.body)).toEqual({ name: "Asha Rao", mobile: "98765 43210", plan: "swing", term: 3, consent: true, website: "" });
  });

  it("shows the API's field errors inline and its other errors as one line", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(new Response(JSON.stringify({ error: "Please check the form.", fields: ["mobile"] }), { status: 400 }))
        .mockResolvedValueOnce(new Response(JSON.stringify({ error: "Reservations are not open yet." }), { status: 503 })),
    );
    render(<Reserve open />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Reserve my plan" }));
    expect(await screen.findByText("Check this field.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reserve my plan" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Reservations are not open yet."));
  });
});
