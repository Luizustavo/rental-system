import { TableClient, AzureNamedKeyCredential } from "@azure/data-tables";
import { azureConfig } from "./config";
import type { Vehicle, Customer, Rental } from "../types";

// Create table clients
function createTableClient(tableName: string): TableClient {
  const { accountName, accountKey, connectionString } = azureConfig.storage;

  if (connectionString) {
    return TableClient.fromConnectionString(connectionString, tableName);
  }

  const credential = new AzureNamedKeyCredential(accountName, accountKey);
  return new TableClient(
    `https://${accountName}.table.core.windows.net`,
    tableName,
    credential
  );
}

// Vehicle operations
export const vehicleTable = {
  client: createTableClient(azureConfig.table.vehiclesTable),

  async create(
    vehicle: Omit<Vehicle, "partitionKey" | "rowKey" | "timestamp">
  ) {
    const entity = {
      partitionKey: "VEHICLE",
      rowKey: `vehicle_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      ...vehicle,
      imageUrls: JSON.stringify(vehicle.imageUrls),
      features: vehicle.features ? JSON.stringify(vehicle.features) : undefined,
    };
    await this.client.createEntity(entity);
    return this.parseVehicle(entity);
  },

  async update(rowKey: string, updates: Partial<Vehicle>) {
    const entity = {
      partitionKey: "VEHICLE",
      rowKey,
      ...updates,
      imageUrls: updates.imageUrls
        ? JSON.stringify(updates.imageUrls)
        : undefined,
      features: updates.features ? JSON.stringify(updates.features) : undefined,
    };
    await this.client.updateEntity(entity, "Merge");
    return entity;
  },

  async delete(rowKey: string) {
    await this.client.deleteEntity("VEHICLE", rowKey);
  },

  async getById(rowKey: string): Promise<Vehicle | null> {
    try {
      const entity = await this.client.getEntity("VEHICLE", rowKey);
      return this.parseVehicle(entity);
    } catch (error) {
      return null;
    }
  },

  async list(filters?: {
    available?: boolean;
    category?: string;
    brand?: string;
    model?: string;
  }): Promise<Vehicle[]> {
    const entities = this.client.listEntities({
      queryOptions: { filter: `PartitionKey eq 'VEHICLE'` },
    });

    const vehicles: Vehicle[] = [];
    for await (const entity of entities) {
      const vehicle = this.parseVehicle(entity);

      // Apply filters
      if (
        filters?.available !== undefined &&
        vehicle.available !== filters.available
      ) {
        continue;
      }
      if (filters?.category && vehicle.category !== filters.category) {
        continue;
      }
      if (
        filters?.brand &&
        !vehicle.brand.toLowerCase().includes(filters.brand.toLowerCase())
      ) {
        continue;
      }
      if (
        filters?.model &&
        !vehicle.model.toLowerCase().includes(filters.model.toLowerCase())
      ) {
        continue;
      }

      vehicles.push(vehicle);
    }

    return vehicles;
  },

  parseVehicle(entity: any): Vehicle {
    return {
      ...entity,
      imageUrls: entity.imageUrls ? JSON.parse(entity.imageUrls) : [],
      features: entity.features ? JSON.parse(entity.features) : undefined,
    } as Vehicle;
  },
};

// Customer operations
export const customerTable = {
  client: createTableClient(azureConfig.table.customersTable),

  async create(
    customer: Omit<Customer, "partitionKey" | "rowKey" | "timestamp">
  ) {
    const entity = {
      partitionKey: "CUSTOMER",
      rowKey: `customer_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`,
      ...customer,
      createdAt: new Date().toISOString(),
    };
    await this.client.createEntity(entity);
    return this.parseCustomer(entity);
  },

  async update(rowKey: string, updates: Partial<Customer>) {
    const entity = {
      partitionKey: "CUSTOMER",
      rowKey,
      ...updates,
    };
    await this.client.updateEntity(entity, "Merge");
    return entity;
  },

  async delete(rowKey: string) {
    await this.client.deleteEntity("CUSTOMER", rowKey);
  },

  async getById(rowKey: string): Promise<Customer | null> {
    try {
      const entity = await this.client.getEntity("CUSTOMER", rowKey);
      return this.parseCustomer(entity as unknown as any);
    } catch (error) {
      return null;
    }
  },

  async list(): Promise<Customer[]> {
    const entities = this.client.listEntities({
      queryOptions: { filter: `PartitionKey eq 'CUSTOMER'` },
    });

    const customers: Customer[] = [];
    for await (const entity of entities) {
      customers.push(this.parseCustomer(entity as unknown as any));
    }

    return customers;
  },

  async findByEmail(email: string): Promise<Customer | null> {
    const entities = this.client.listEntities({
      queryOptions: {
        filter: `PartitionKey eq 'CUSTOMER' and email eq '${email}'`,
      },
    });

    for await (const entity of entities) {
      return this.parseCustomer(entity as unknown as any);
    }

    return null;
  },

  parseCustomer(entity: any): Customer {
    return {
      ...entity,
    } as Customer;
  },
};

// Rental operations
export const rentalTable = {
  client: createTableClient(azureConfig.table.rentalsTable),

  async create(rental: Omit<Rental, "partitionKey" | "rowKey" | "timestamp">) {
    const entity = {
      partitionKey: "RENTAL",
      rowKey: `rental_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...rental,
      createdAt: new Date().toISOString(),
    };
    await this.client.createEntity(entity);
    return this.parseRental(entity);
  },

  async update(rowKey: string, updates: Partial<Rental>) {
    const entity = {
      partitionKey: "RENTAL",
      rowKey,
      ...updates,
    };
    await this.client.updateEntity(entity, "Merge");
    return entity;
  },

  async delete(rowKey: string) {
    await this.client.deleteEntity("RENTAL", rowKey);
  },

  async getById(rowKey: string): Promise<Rental | null> {
    try {
      const entity = await this.client.getEntity("RENTAL", rowKey);
      return this.parseRental(entity as unknown as any);
    } catch (error) {
      return null;
    }
  },

  async list(filters?: {
    customerId?: string;
    vehicleId?: string;
    status?: string;
  }): Promise<Rental[]> {
    let filterQuery = `PartitionKey eq 'RENTAL'`;

    if (filters?.customerId) {
      filterQuery += ` and customerId eq '${filters.customerId}'`;
    }
    if (filters?.vehicleId) {
      filterQuery += ` and vehicleId eq '${filters.vehicleId}'`;
    }
    if (filters?.status) {
      filterQuery += ` and status eq '${filters.status}'`;
    }

    const entities = this.client.listEntities({
      queryOptions: { filter: filterQuery },
    });

    const rentals: Rental[] = [];
    for await (const entity of entities) {
      rentals.push(this.parseRental(entity as unknown as any));
    }

    return rentals;
  },

  parseRental(entity: any): Rental {
    return {
      ...entity,
    } as Rental;
  },
};
