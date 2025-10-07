"use client";

import { useState } from "react";
import { StatsCard } from "@/components/admin/stats-card";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useVehicles } from "@/hooks/use-vehicles";
import { useCustomers } from "@/hooks/use-customers";
import { useRentals } from "@/hooks/use-rentals";
import { Car, Users, Calendar, DollarSign, AlertCircle } from "lucide-react";
import { RentalCard } from "@/components/rentals/rental-card";
import { RentalForm } from "@/components/rentals/rental-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { Rental } from "@/lib/types";

export default function AdminDashboard() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRental, setEditingRental] = useState<Rental | undefined>();

  const { vehicles, isLoading: loadingVehicles } = useVehicles();
  const { customers, isLoading: loadingCustomers } = useCustomers();
  const {
    rentals,
    isLoading: loadingRentals,
    mutate: mutateRentals,
  } = useRentals();

  const availableVehicles = vehicles?.filter((v) => v.available).length || 0;
  const activeRentals =
    rentals?.filter((r) => r.status === "active").length || 0;
  const pendingRentals =
    rentals?.filter((r) => r.status === "pending").length || 0;
  const totalRevenue =
    rentals
      ?.filter((r) => r.status === "completed")
      .reduce((sum, r) => sum + r.totalAmount, 0)
      .toFixed(2) || "0.00";

  const recentRentals = rentals?.slice(0, 5) || [];

  const handleEditRental = (rental: any) => {
    setEditingRental(rental);
    setIsFormOpen(true);
  };

  const handleCancelRental = async (rental: any) => {
    if (!confirm("Tem certeza que deseja cancelar esta locação?")) return;

    try {
      const response = await fetch(`/api/rentals/${rental.rowKey}/cancel`, {
        method: "POST",
      });

      if (response.ok) {
        mutateRentals();
        alert("Locação cancelada com sucesso!");
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error("Error cancelling rental:", error);
      alert("Erro ao cancelar locação");
    }
  };

  const handleCompleteRental = async (rental: any) => {
    if (!confirm("Tem certeza que deseja concluir esta locação?")) return;

    try {
      const response = await fetch(`/api/rentals/${rental.rowKey}/complete`, {
        method: "POST",
      });

      if (response.ok) {
        mutateRentals();
        alert("Locação concluída com sucesso!");
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error}`);
      }
    } catch (error) {
      console.error("Error completing rental:", error);
      alert("Erro ao concluir locação");
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setEditingRental(undefined);
    mutateRentals();
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingRental(undefined);
  };

  if (loadingVehicles || loadingCustomers || loadingRentals) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Visão geral do sistema de locação
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-8">
      <div className="px-1">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-sm sm:text-base text-muted-foreground">
          Visão geral do sistema de locação
        </p>
      </div>

      <div className="grid gap-3 sm:gap-4 grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Veículos Disponíveis"
          value={availableVehicles}
          description={`${vehicles?.length || 0} veículos no total`}
          icon={Car}
        />
        <StatsCard
          title="Total de Clientes"
          value={customers?.length || 0}
          description="Clientes cadastrados"
          icon={Users}
        />
        <StatsCard
          title="Locações Ativas"
          value={activeRentals}
          description={`${pendingRentals} pendentes`}
          icon={Calendar}
        />
        <StatsCard
          title="Receita Total"
          value={`R$ ${totalRevenue}`}
          description="Locações concluídas"
          icon={DollarSign}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg sm:text-xl">Locações Recentes</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Últimas 5 locações registradas no sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentRentals.length > 0 ? (
            <div className="grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
              {recentRentals.map((rental) => (
                <RentalCard
                  key={rental.rowKey}
                  rental={rental}
                  onEdit={handleEditRental}
                  onCancel={handleCancelRental}
                  onComplete={handleCompleteRental}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 sm:py-12">
              <AlertCircle className="h-10 w-10 sm:h-12 sm:w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm sm:text-base text-muted-foreground">
                Nenhuma locação registrada ainda
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Editar Locação</DialogTitle>
          </DialogHeader>
          <RentalForm rental={editingRental} onSuccess={handleFormSuccess} onCancel={handleFormCancel} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
