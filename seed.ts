// seed.ts
import { collection, getDocs, addDoc } from "firebase/firestore";
import { db } from "./client/src/lib/firestore"; // your firebase config

async function seedDatabase() {
  try {
    // 1. Create Merchant with new schema format
    const merchantRef = await addDoc(collection(db, "merchants"), {
      businessName: "Demo Electronics Store",
      businessType: "Retailer", // New field: Distributor, Wholesaler, or Retailer
      merchantType: "Individual", // New field: Individual or Organization
      contactFirstName: "John",
      contactLastName: "Doe",
      email: "demo@merchant.com",
      phone: "+2349012345678",
      // Individual merchant requires governmentId
      governmentId: {
        idType: "National ID (NIN)",
        idNumber: "12345678901"
      },
      // Bank details
      bankAccountDetails: {
        bankName: "Demo Bank",
        accountNumber: "1234567890",
        accountName: "John Doe"
      },
      approved: true,
      createdAt: new Date().toISOString(),
    });

    const merchantId = merchantRef.id;
    console.log("✅ Individual Merchant created with ID:", merchantId);

    // Create an Organization merchant as well
    const orgMerchantRef = await addDoc(collection(db, "merchants"), {
      businessName: "Demo Corp Ltd",
      businessType: "Distributor", 
      merchantType: "Organization",
      contactFirstName: "Jane",
      contactLastName: "Smith", 
      email: "jane@democorp.com",
      phone: "+2349087654321",
      // Organization merchant requires CAC number
      cacNumber: "RC123456",
      // Bank details
      bankAccountDetails: {
        bankName: "Corporate Bank",
        accountNumber: "9876543210", 
        accountName: "Demo Corp Ltd"
      },
      approved: true,
      createdAt: new Date().toISOString(),
    });

    const orgMerchantId = orgMerchantRef.id;
    console.log("✅ Organization Merchant created with ID:", orgMerchantId);

    // 2. Check if categories already exist
    const categoriesSnapshot = await getDocs(collection(db, "categories"));

    let categories: { id: string; name: string }[] = [];

    if (categoriesSnapshot.empty) {
      console.log("⚠️ No categories found. Creating default 10 categories...");

      const defaultCategories = [
        "Electronics",
        "Fashion", 
        "Food",
        "Health",
        "Home & Garden",
        "Books",
        "Automotive",
        "Sports",
        "Services",
        "Beauty",
      ];

      for (const cat of defaultCategories) {
        const catRef = await addDoc(collection(db, "categories"), {
          name: cat,
          country: "Nigeria",
          description: `${cat} products available in Nigeria`,
          isActive: true,
          createdAt: new Date().toISOString(),
        });

        categories.push({ id: catRef.id, name: cat });
      }
    } else {
      console.log("✅ Using existing categories...");
      categories = categoriesSnapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name,
      }));
    }

    // 3. Add 5 products per category for each merchant
    for (const category of categories) {
      console.log(`📂 Adding products under category: ${category.name}`);

      // Add products for Individual merchant
      for (let i = 1; i <= 5; i++) {
        await addDoc(collection(db, "products"), {
          name: `${category.name} Product ${i}`,
          description: `Sample description for ${category.name} product ${i} from Individual merchant`,
          price: Math.floor(Math.random() * 10000) + 1000,
          categoryId: category.id,
          categoryName: category.name,
          merchantId,
          country: "Nigeria",
          images: [
            `https://via.placeholder.com/300?text=${encodeURIComponent(
              category.name
            )}+${i}`,
          ],
          createdAt: new Date().toISOString(),
          isFeatured: i <= 2, // Make first 2 products featured
          deleted: false,
        });
      }

      // Add products for Organization merchant  
      for (let i = 6; i <= 10; i++) {
        await addDoc(collection(db, "products"), {
          name: `${category.name} Product ${i}`,
          description: `Sample description for ${category.name} product ${i} from Organization merchant`,
          price: Math.floor(Math.random() * 15000) + 2000,
          categoryId: category.id,
          categoryName: category.name,
          merchantId: orgMerchantId,
          country: "Nigeria",
          images: [
            `https://via.placeholder.com/300?text=${encodeURIComponent(
              category.name
            )}+${i}`,
          ],
          createdAt: new Date().toISOString(),
          isFeatured: i <= 7, // Make first 2 products featured
          deleted: false,
        });
      }

      console.log(`✅ 10 products added under ${category.name}`);
    }

    console.log("🎉 Database seeding complete!");
    console.log(`📊 Created 2 merchants and ${categories.length * 10} products`);
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  }
}

// Run once
seedDatabase();