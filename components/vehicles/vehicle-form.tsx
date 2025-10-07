"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Upload, X, Loader2 } from "lucide-react"
import type { Vehicle } from "@/lib/types"

interface VehicleFormProps {
  vehicle?: Vehicle
  onSuccess?: () => void
  onCancel?: () => void
}

export function VehicleForm({ vehicle, onSuccess, onCancel }: VehicleFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [imageUrls, setImageUrls] = useState<string[]>(vehicle?.imageUrls || [])
  const [features, setFeatures] = useState<string>(vehicle?.features?.join(", ") || "")

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploadingImages(true)

    try {
      const uploadPromises = Array.from(files).map(async (file) => {
        const formData = new FormData()
        formData.append("file", file)
        formData.append("vehicleId", vehicle?.rowKey || `temp_${Date.now()}`)

        const response = await fetch("/api/vehicles/upload-image", {
          method: "POST",
          body: formData,
        })

        const data = await response.json()
        return data.imageUrl
      })

      const urls = await Promise.all(uploadPromises)
      setImageUrls([...imageUrls, ...urls])
    } catch (error) {
      console.error("Error uploading images:", error)
      alert("Erro ao fazer upload das imagens")
    } finally {
      setUploadingImages(false)
    }
  }

  const removeImage = (index: number) => {
    setImageUrls(imageUrls.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    const formData = new FormData(e.currentTarget)

    const vehicleData = {
      brand: formData.get("brand") as string,
      model: formData.get("model") as string,
      year: Number.parseInt(formData.get("year") as string),
      licensePlate: formData.get("licensePlate") as string,
      dailyRate: Number.parseFloat(formData.get("dailyRate") as string),
      available: formData.get("available") === "true",
      category: formData.get("category") as string,
      transmission: formData.get("transmission") as string,
      fuelType: formData.get("fuelType") as string,
      seats: Number.parseInt(formData.get("seats") as string),
      description: formData.get("description") as string,
      imageUrls,
      features: features
        .split(",")
        .map((f) => f.trim())
        .filter(Boolean),
    }

    try {
      const url = vehicle ? `/api/vehicles/${vehicle.rowKey}` : "/api/vehicles"
      const method = vehicle ? "PATCH" : "POST"

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(vehicleData),
      })

      if (response.ok) {
        onSuccess?.()
      } else {
        const error = await response.json()
        alert(`Erro: ${error.message}`)
      }
    } catch (error) {
      console.error("Error saving vehicle:", error)
      alert("Erro ao salvar veículo")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Informações Básicas</CardTitle>
          <CardDescription>Dados principais do veículo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="brand">Marca</Label>
              <Input id="brand" name="brand" defaultValue={vehicle?.brand} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="model">Modelo</Label>
              <Input id="model" name="model" defaultValue={vehicle?.model} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Ano</Label>
              <Input id="year" name="year" type="number" min="1900" max="2030" defaultValue={vehicle?.year} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="licensePlate">Placa</Label>
              <Input id="licensePlate" name="licensePlate" defaultValue={vehicle?.licensePlate} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dailyRate">Valor Diária (R$)</Label>
              <Input
                id="dailyRate"
                name="dailyRate"
                type="number"
                step="0.01"
                min="0"
                defaultValue={vehicle?.dailyRate}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="seats">Lugares</Label>
              <Input id="seats" name="seats" type="number" min="1" max="20" defaultValue={vehicle?.seats} required />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Select name="category" defaultValue={vehicle?.category || "economy"}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="economy">Econômico</SelectItem>
                  <SelectItem value="compact">Compacto</SelectItem>
                  <SelectItem value="suv">SUV</SelectItem>
                  <SelectItem value="luxury">Luxo</SelectItem>
                  <SelectItem value="van">Van</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="transmission">Transmissão</Label>
              <Select name="transmission" defaultValue={vehicle?.transmission || "manual"}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a transmissão" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual</SelectItem>
                  <SelectItem value="automatic">Automático</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fuelType">Combustível</Label>
              <Select name="fuelType" defaultValue={vehicle?.fuelType || "gasoline"}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o combustível" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gasoline">Gasolina</SelectItem>
                  <SelectItem value="diesel">Diesel</SelectItem>
                  <SelectItem value="electric">Elétrico</SelectItem>
                  <SelectItem value="hybrid">Híbrido</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="available">Disponibilidade</Label>
              <Select name="available" defaultValue={vehicle?.available ? "true" : "false"}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione a disponibilidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="true">Disponível</SelectItem>
                  <SelectItem value="false">Indisponível</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Textarea id="description" name="description" defaultValue={vehicle?.description} rows={3} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="features">Características (separadas por vírgula)</Label>
            <Input
              id="features"
              name="features"
              value={features}
              onChange={(e) => setFeatures(e.target.value)}
              placeholder="Ex: Ar condicionado, Direção hidráulica, Vidros elétricos"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Imagens</CardTitle>
          <CardDescription>Adicione fotos do veículo</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Label htmlFor="images" className="cursor-pointer">
              <div className="flex items-center gap-2 px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80">
                <Upload className="h-4 w-4" />
                <span>Upload de Imagens</span>
              </div>
              <Input
                id="images"
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                disabled={uploadingImages}
              />
            </Label>
            {uploadingImages && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Fazendo upload...</span>
              </div>
            )}
          </div>

          {imageUrls.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {imageUrls.map((url, index) => (
                <div key={index} className="relative group">
                  <img
                    src={url || "/placeholder.svg"}
                    alt={`Veículo ${index + 1}`}
                    className="w-full h-32 object-cover rounded-md"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : vehicle ? (
            "Atualizar Veículo"
          ) : (
            "Cadastrar Veículo"
          )}
        </Button>
      </div>
    </form>
  )
}
