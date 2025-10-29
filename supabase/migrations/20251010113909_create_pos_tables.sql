/*
  # Point of Sale System Schema

  ## Overview
  Creates a complete database schema for a mart POS system with products, categories, sales tracking, and transaction management.

  ## New Tables

  ### 1. `categories`
  - `id` (uuid, primary key) - Unique category identifier
  - `name` (text) - Category name
  - `created_at` (timestamptz) - Creation timestamp

  ### 2. `products`
  - `id` (uuid, primary key) - Unique product identifier
  - `name` (text) - Product name
  - `sku` (text, unique) - Stock keeping unit
  - `price` (numeric) - Product price
  - `cost` (numeric) - Product cost (for profit calculation)
  - `stock_quantity` (integer) - Current stock level
  - `category_id` (uuid) - Foreign key to categories
  - `barcode` (text, optional) - Product barcode
  - `image_url` (text, optional) - Product image URL
  - `is_active` (boolean) - Whether product is active for sale
  - `created_at` (timestamptz) - Creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. `sales`
  - `id` (uuid, primary key) - Unique sale identifier
  - `sale_number` (text, unique) - Human-readable sale number
  - `subtotal` (numeric) - Total before tax
  - `tax_amount` (numeric) - Tax amount
  - `total_amount` (numeric) - Final total
  - `payment_method` (text) - Payment method (cash, card, etc)
  - `cashier_id` (uuid) - Foreign key to auth.users
  - `created_at` (timestamptz) - Sale timestamp

  ### 4. `sale_items`
  - `id` (uuid, primary key) - Unique item identifier
  - `sale_id` (uuid) - Foreign key to sales
  - `product_id` (uuid) - Foreign key to products
  - `product_name` (text) - Product name at time of sale
  - `quantity` (integer) - Quantity sold
  - `unit_price` (numeric) - Price per unit at time of sale
  - `unit_cost` (numeric) - Cost per unit at time of sale
  - `subtotal` (numeric) - Line item subtotal
  - `created_at` (timestamptz) - Creation timestamp

  ## Security
  - Enable RLS on all tables
  - Policies for authenticated users to manage products
  - Policies for authenticated users to create and view sales
  - Policies for viewing sale items related to accessible sales

  ## Indexes
  - Index on products.category_id for faster category filtering
  - Index on products.sku for faster lookups
  - Index on products.barcode for barcode scanning
  - Index on sale_items.sale_id for faster sale detail retrieval
  - Index on sales.created_at for date-based queries

  ## Important Notes
  1. Products track both cost and price for profit margin analysis
  2. Sale items store product name and price at time of sale to preserve historical data
  3. Stock quantity is managed at product level
  4. Tax calculation is stored per transaction
  5. All tables use RLS for data security
*/

-- Create categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text UNIQUE NOT NULL,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  cost numeric(10,2) DEFAULT 0 CHECK (cost >= 0),
  stock_quantity integer DEFAULT 0 CHECK (stock_quantity >= 0),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  barcode text,
  image_url text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_number text UNIQUE NOT NULL,
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  tax_amount numeric(10,2) NOT NULL DEFAULT 0,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  payment_method text NOT NULL DEFAULT 'cash',
  cashier_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Create sale_items table
CREATE TABLE IF NOT EXISTS sale_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sale_id uuid REFERENCES sales(id) ON DELETE CASCADE NOT NULL,
  product_id uuid REFERENCES products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL CHECK (unit_price >= 0),
  unit_cost numeric(10,2) DEFAULT 0 CHECK (unit_cost >= 0),
  subtotal numeric(10,2) NOT NULL CHECK (subtotal >= 0),
  created_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_barcode ON products(barcode) WHERE barcode IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX IF NOT EXISTS idx_sales_created_at ON sales(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sales_cashier_id ON sales(cashier_id);

-- Enable Row Level Security
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;

-- Categories policies
CREATE POLICY "Authenticated users can view categories"
  ON categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

-- Products policies
CREATE POLICY "Authenticated users can view products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- Sales policies
CREATE POLICY "Authenticated users can view sales"
  ON sales FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert sales"
  ON sales FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = cashier_id);

-- Sale items policies
CREATE POLICY "Authenticated users can view sale items"
  ON sale_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM sales
      WHERE sales.id = sale_items.sale_id
    )
  );

CREATE POLICY "Authenticated users can insert sale items"
  ON sale_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM sales
      WHERE sales.id = sale_items.sale_id
      AND sales.cashier_id = auth.uid()
    )
  );

-- Function to update product updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to generate sale number
CREATE OR REPLACE FUNCTION generate_sale_number()
RETURNS TRIGGER AS $$
BEGIN
  NEW.sale_number = 'SALE-' || TO_CHAR(NEW.created_at, 'YYYYMMDD') || '-' || LPAD(nextval('sale_number_seq')::text, 6, '0');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create sequence for sale numbers
CREATE SEQUENCE IF NOT EXISTS sale_number_seq;

-- Trigger to auto-generate sale number
CREATE TRIGGER generate_sale_number_trigger
  BEFORE INSERT ON sales
  FOR EACH ROW
  EXECUTE FUNCTION generate_sale_number();