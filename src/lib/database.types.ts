export type Database = {
  public: {
    Tables: {
      categories: {
        Row: {
          id: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          name: string;
          sku: string;
          price: number;
          cost: number;
          stock_quantity: number;
          category_id: string | null;
          barcode: string | null;
          image_url: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sku: string;
          price: number;
          cost?: number;
          stock_quantity?: number;
          category_id?: string | null;
          barcode?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sku?: string;
          price?: number;
          cost?: number;
          stock_quantity?: number;
          category_id?: string | null;
          barcode?: string | null;
          image_url?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      sales: {
        Row: {
          id: string;
          sale_number: string;
          subtotal: number;
          tax_amount: number;
          total_amount: number;
          payment_method: string;
          cashier_id: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_number?: string;
          subtotal?: number;
          tax_amount?: number;
          total_amount?: number;
          payment_method?: string;
          cashier_id?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_number?: string;
          subtotal?: number;
          tax_amount?: number;
          total_amount?: number;
          payment_method?: string;
          cashier_id?: string | null;
          created_at?: string;
        };
      };
      sale_items: {
        Row: {
          id: string;
          sale_id: string;
          product_id: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          unit_cost: number;
          subtotal: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          sale_id: string;
          product_id?: string | null;
          product_name: string;
          quantity: number;
          unit_price: number;
          unit_cost?: number;
          subtotal: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          sale_id?: string;
          product_id?: string | null;
          product_name?: string;
          quantity?: number;
          unit_price?: number;
          unit_cost?: number;
          subtotal?: number;
          created_at?: string;
        };
      };
    };
  };
};
