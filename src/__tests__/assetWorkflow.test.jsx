import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/api", () => ({
  assetsApi: {
    getAssets: vi.fn(),
    getCatalog: vi.fn(),
    createCatalogItem: vi.fn(),
    updateCatalogItem: vi.fn(),
    deleteCatalogItem: vi.fn(),
  },
  employeesApi: {
    getAllEmployees: vi.fn(),
  },
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

import { assetsApi, employeesApi } from "@/api";
import SettingsAssets from "@/pages/Settings/SettingsAssets";
import TemplateForm from "@/components/templates/TemplateForm";

function renderWithProviders(ui, { initialEntries = ["/"] } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
    </MemoryRouter>
  );
}

describe("asset workflow frontend", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.hasPointerCapture = vi.fn(() => false);
    Element.prototype.setPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    assetsApi.getAssets.mockResolvedValue([]);
    employeesApi.getAllEmployees.mockResolvedValue([]);
    assetsApi.getCatalog.mockResolvedValue([
      { _id: "catalog-laptop", name: "Laptop", type: "laptop", availableQuantity: 4 },
    ]);
    assetsApi.createCatalogItem.mockResolvedValue({});
    assetsApi.updateCatalogItem.mockResolvedValue({});
    assetsApi.deleteCatalogItem.mockResolvedValue({});
  });

  it("creates catalog entries with their available quantity", async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsAssets />, { initialEntries: ["/?tab=catalog"] });

    await user.click(await screen.findByRole("button", { name: /add catalog item/i }));
    await user.type(screen.getByLabelText("Name"), "Laptop");
    await user.click(screen.getByRole("combobox", { name: "Type" }));
    await user.click(await screen.findByRole("option", { name: "Laptop" }));
    await user.clear(screen.getByLabelText("Available quantity"));
    await user.type(screen.getByLabelText("Available quantity"), "4");
    await user.click(screen.getByRole("button", { name: "Add item" }));

    await waitFor(() => expect(assetsApi.createCatalogItem).toHaveBeenCalledWith({
      name: "Laptop",
      type: "laptop",
      description: "",
      availableQuantity: 4,
    }));
  });

  it("restores and saves template asset requirements and stock policy", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    renderWithProviders(
      <TemplateForm
        initialData={{
          _id: "template-1",
          name: "New Hire",
          assets: [{ catalogItemId: "catalog-laptop", quantity: 2 }],
          allowOnboardingWithoutStock: true,
        }}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
        isSubmitting={false}
      />
    );

    expect(await screen.findByText("Laptop")).toBeInTheDocument();
    expect(screen.getByLabelText("Quantity")).toHaveValue(2);
    expect(screen.getByRole("switch", { name: /allow onboarding without available stock/i })).toBeChecked();

    await user.clear(screen.getByLabelText("Quantity"));
    await user.type(screen.getByLabelText("Quantity"), "3");
    await user.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({
      assets: [{ catalogItemId: "catalog-laptop", quantity: 3 }],
      allowOnboardingWithoutStock: true,
    }));
  });
});
