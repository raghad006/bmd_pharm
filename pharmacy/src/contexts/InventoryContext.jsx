import React, { createContext, useContext, useState, useEffect } from 'react';
import { inventoryService, initializeCollections } from '../services/firebaseServices';

// Initial inventory data (for seeding Firebase if empty)
const initialInventory = [
  {
    name: 'Amoxicillin', strength: '500mg', category: 'Antibiotic', form: 'Capsules',
    stock: 150, unit: 'capsules', price: 15.99, cost: 8.00,
    supplier: 'PharmaCo', batch: 'B001', batchNumber: 'B001',
    expiryDate: '2026-12-31', location: 'A-12', reorderLevel: 20,
    requiresPrescription: true, notes: '',
    batches: [
      { id: 'B001-1', expiryDate: '2026-12-31', stock: 80 },
      { id: 'B001-2', expiryDate: '2027-02-28', stock: 70 },
    ],
  },
  {
    name: 'Ibuprofen', strength: '400mg', category: 'Pain Relief', form: 'Tablets',
    stock: 45, unit: 'tablets', price: 8.50, cost: 4.00,
    supplier: 'MediSupply', batch: 'B002', batchNumber: 'B002',
    expiryDate: '2026-08-15', location: 'B-04', reorderLevel: 20,
    requiresPrescription: false, notes: '',
    batches: [
      { id: 'B002-1', expiryDate: '2026-06-25', stock: 10 },
      { id: 'B002-2', expiryDate: '2026-09-01', stock: 35 },
    ],
  },
  {
    name: 'Paracetamol', strength: '500mg', category: 'Pain Relief', form: 'Tablets',
    stock: 12, unit: 'tablets', price: 5.75, cost: 2.50,
    supplier: 'HealthPharm', batch: 'B003', batchNumber: 'B003',
    expiryDate: '2026-06-30', location: 'B-05', reorderLevel: 20,
    requiresPrescription: false, notes: '',
    batches: [{ id: 'B003', expiryDate: '2026-06-30', stock: 12 }],
  },
  {
    name: 'Omeprazole', strength: '20mg', category: 'Gastric', form: 'Capsules',
    stock: 30, unit: 'capsules', price: 12.25, cost: 6.00,
    supplier: 'GastroCare', batch: 'B004', batchNumber: 'B004',
    expiryDate: '2026-04-30', location: 'C-08', reorderLevel: 20,
    requiresPrescription: false, notes: '',
    batches: [{ id: 'B004', expiryDate: '2026-04-30', stock: 30 }],
  },
  {
    name: 'Metformin', strength: '850mg', category: 'Diabetes', form: 'Tablets',
    stock: 8, unit: 'tablets', price: 9.99, cost: 5.00,
    supplier: 'DiabeMed', batch: 'B005', batchNumber: 'B005',
    expiryDate: '2026-03-15', location: 'D-02', reorderLevel: 20,
    requiresPrescription: true, notes: '',
    batches: [{ id: 'B005', expiryDate: '2026-03-15', stock: 8 }],
  },
];

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unsubscribeInventory, setUnsubscribeInventory] = useState(null);

  // Initialize Firebase data
  useEffect(() => {
    const initializeData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Initialize collections and check if they have data
        const counts = await initializeCollections();

        // If inventory is empty, seed with initial data
        if (counts.inventoryCount === 0) {
          console.log('Seeding Firebase with initial inventory data...');
          for (const item of initialInventory) {
            await inventoryService.create(item);
          }
        }

        // Load inventory data
        const inventoryData = await inventoryService.getAll();
        setInventory(inventoryData);

        // Set up real-time listener
        const unsubscribe = inventoryService.subscribeToInventory((updatedInventory) => {
          setInventory(updatedInventory);
        });
        setUnsubscribeInventory(() => unsubscribe);

      } catch (err) {
        console.error('Error initializing inventory:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initializeData();

    // Cleanup listener on unmount
    return () => {
      if (unsubscribeInventory) {
        unsubscribeInventory();
      }
    };
  }, []);

  // Function to add stock (used by suppliers)
  const addStock = async (medicineId, quantity, batchId = null, expiryDate = null) => {
    try {
      setError(null);
      const newStock = await inventoryService.addStock(medicineId, quantity, batchId && expiryDate ? {
        id: batchId,
        expiryDate: new Date(expiryDate)
      } : null);

      // Update local state immediately for better UX
      setInventory(prevInventory =>
        prevInventory.map(item => {
          if (item.id === medicineId) {
            const updatedStock = item.stock + quantity;
            let updatedBatches = item.batches || [];

            if (batchId && expiryDate) {
              const existingBatchIndex = updatedBatches.findIndex(batch => batch.id === batchId);
              if (existingBatchIndex >= 0) {
                updatedBatches[existingBatchIndex].stock += quantity;
              } else {
                updatedBatches.push({
                  id: batchId,
                  expiryDate: expiryDate,
                  stock: quantity
                });
              }
            }

            return {
              ...item,
              stock: updatedStock,
              batches: updatedBatches
            };
          }
          return item;
        })
      );

      return newStock;
    } catch (err) {
      console.error('Error adding stock:', err);
      setError(err.message);
      throw err;
    }
  };

  // Function to deduct stock (used by orders)
  const deductStock = async (medicineId, quantity) => {
    try {
      setError(null);
      const newStock = await inventoryService.deductStock(medicineId, quantity);

      // Update local state immediately for better UX
      setInventory(prevInventory =>
        prevInventory.map(item => {
          if (item.id === medicineId) {
            const updatedStock = Math.max(0, item.stock - quantity);

            // Deduct from batches (FIFO - First In, First Out)
            let remainingQuantity = quantity;
            const updatedBatches = [...(item.batches || [])];

            for (let i = 0; i < updatedBatches.length && remainingQuantity > 0; i++) {
              if (updatedBatches[i].stock > 0) {
                const deductAmount = Math.min(updatedBatches[i].stock, remainingQuantity);
                updatedBatches[i].stock -= deductAmount;
                remainingQuantity -= deductAmount;
              }
            }

            return {
              ...item,
              stock: updatedStock,
              batches: updatedBatches
            };
          }
          return item;
        })
      );

      return newStock;
    } catch (err) {
      console.error('Error deducting stock:', err);
      setError(err.message);
      throw err;
    }
  };

  // Function to check if stock is available
  const checkStock = (medicineId, quantity) => {
    const item = inventory.find(item => item.id === medicineId);
    return item ? item.stock >= quantity : false;
  };

  // Function to get low stock items
  const getLowStockItems = (threshold = 20) => {
    return inventory.filter(item => item.stock <= threshold);
  };

  // Function to get expired or expiring soon items
  const getExpiringItems = (daysAhead = 30) => {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + daysAhead);

    return inventory.filter(item => {
      const expiryDate = new Date(item.expiryDate);
      return expiryDate <= futureDate;
    });
  };

  // Function to add new medicine
  const addMedicine = async (medicineData) => {
    try {
      setError(null);
      const firebaseData = {
        ...medicineData,
        expiryDate: new Date(medicineData.expiryDate),
        stock: parseInt(medicineData.stock) || 0,
        price: parseFloat(medicineData.price) || 0
      };

      const newId = await inventoryService.create(firebaseData);

      // Add to local state immediately
      const newMedicine = {
        id: newId,
        ...firebaseData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      setInventory(prev => [...prev, newMedicine]);

      return newId;
    } catch (err) {
      console.error('Error adding medicine:', err);
      setError(err.message);
      throw err;
    }
  };

  // Function to update medicine
  const updateMedicine = async (id, updateData) => {
    try {
      setError(null);
      const firebaseData = {
        ...updateData,
        ...(updateData.expiryDate && { expiryDate: new Date(updateData.expiryDate) }),
        ...(updateData.stock && { stock: parseInt(updateData.stock) }),
        ...(updateData.price && { price: parseFloat(updateData.price) })
      };

      await inventoryService.update(id, firebaseData);

      // Update local state immediately
      setInventory(prev =>
        prev.map(item =>
          item.id === id
            ? { ...item, ...firebaseData, updatedAt: new Date() }
            : item
        )
      );
    } catch (err) {
      console.error('Error updating medicine:', err);
      setError(err.message);
      throw err;
    }
  };

  // Function to delete medicine
  const deleteMedicine = async (id) => {
    try {
      setError(null);
      await inventoryService.delete(id);

      // Remove from local state immediately
      setInventory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Error deleting medicine:', err);
      setError(err.message);
      throw err;
    }
  };

  const value = {
    inventory,
    loading,
    error,
    addStock,
    deductStock,
    checkStock,
    getLowStockItems,
    getExpiringItems,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    // Utility functions
    clearError: () => setError(null)
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};