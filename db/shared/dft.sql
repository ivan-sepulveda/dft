-- Duty Hunter (dft) inside a shared Supabase project.
-- Generated from the database backup of 2026-12-24. Structure only, no data.
-- Every app gets its own schema; this one is `dft`. Storage buckets are
-- prefixed `dft-` for the same reason. auth.users is shared by all apps.
--
-- After running this, add `dft` to Exposed schemas in the Data API settings.

CREATE SCHEMA IF NOT EXISTS dft;
GRANT USAGE ON SCHEMA dft TO anon, authenticated, service_role;


-- ---------- Tables ----------

CREATE TABLE dft.airports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    iata_code text NOT NULL,
    airport_name text NOT NULL,
    city text,
    country_code text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    latitude numeric(9,6),
    longitude numeric(9,6),
    CONSTRAINT airport_iata_code_format CHECK (((iata_code = upper(iata_code)) AND (char_length(iata_code) = 3)))
);

CREATE TABLE dft.brands (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE dft.categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE dft.favorite_airports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    airport_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE dft.favorite_brands (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    brand_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE dft.favorite_products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    product_id uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE dft.products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    category_id uuid NOT NULL,
    brand_id uuid NOT NULL,
    product_line text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    variant text,
    size_value numeric(10,2),
    size_unit text,
    image_url text,
    CONSTRAINT products_size_unit_allowed CHECK (((size_unit IS NULL) OR (size_unit = ANY (ARRAY['mL'::text, 'ml'::text, 'L'::text, 'g'::text, 'kg'::text, 'oz'::text, 'fl oz'::text, 'count'::text, 'pack'::text, 'carton'::text])))),
    CONSTRAINT products_size_value_positive CHECK (((size_value IS NULL) OR (size_value > (0)::numeric)))
);

CREATE TABLE dft.profiles (
    id uuid NOT NULL,
    username text NOT NULL,
    display_name text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    avatar_url text,
    CONSTRAINT username_length CHECK (((char_length(username) >= 3) AND (char_length(username) <= 30)))
);

CREATE TABLE dft.sighting_photos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    sighting_id uuid NOT NULL,
    storage_path text NOT NULL,
    uploaded_by uuid NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE dft.sightings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    product_id uuid NOT NULL,
    store_id uuid NOT NULL,
    user_id uuid NOT NULL,
    notes text,
    seen_at timestamp with time zone DEFAULT now() NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    price numeric(12,2),
    currency_code text,
    CONSTRAINT sightings_currency_code_format CHECK (((currency_code IS NULL) OR (currency_code ~ '^[A-Z]{3}$'::text))),
    CONSTRAINT sightings_price_nonnegative CHECK (((price IS NULL) OR (price >= (0)::numeric)))
);

CREATE TABLE dft.stores (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    airport_id uuid NOT NULL,
    store_identifier text,
    store_name text,
    terminal text NOT NULL,
    nearest_gate text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


-- ---------- Keys and constraints ----------

ALTER TABLE ONLY dft.airports
    ADD CONSTRAINT airports_iata_code_key UNIQUE (iata_code);
ALTER TABLE ONLY dft.airports
    ADD CONSTRAINT airports_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.brands
    ADD CONSTRAINT brands_name_key UNIQUE (name);
ALTER TABLE ONLY dft.brands
    ADD CONSTRAINT brands_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.categories
    ADD CONSTRAINT categories_name_key UNIQUE (name);
ALTER TABLE ONLY dft.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.favorite_airports
    ADD CONSTRAINT favorite_airports_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.favorite_airports
    ADD CONSTRAINT favorite_airports_user_airport_unique UNIQUE (user_id, airport_id);
ALTER TABLE ONLY dft.favorite_brands
    ADD CONSTRAINT favorite_brands_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.favorite_brands
    ADD CONSTRAINT favorite_brands_user_brand_unique UNIQUE (user_id, brand_id);
ALTER TABLE ONLY dft.favorite_products
    ADD CONSTRAINT favorite_products_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.favorite_products
    ADD CONSTRAINT favorite_products_user_product_unique UNIQUE (user_id, product_id);
ALTER TABLE ONLY dft.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.profiles
    ADD CONSTRAINT profiles_username_key UNIQUE (username);
ALTER TABLE ONLY dft.sighting_photos
    ADD CONSTRAINT sighting_photos_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.sighting_photos
    ADD CONSTRAINT sighting_photos_storage_path_key UNIQUE (storage_path);
ALTER TABLE ONLY dft.sightings
    ADD CONSTRAINT sightings_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.stores
    ADD CONSTRAINT stores_pkey PRIMARY KEY (id);
ALTER TABLE ONLY dft.products
    ADD CONSTRAINT unique_product UNIQUE (category_id, brand_id, product_line);
ALTER TABLE ONLY dft.stores
    ADD CONSTRAINT unique_store_location UNIQUE (airport_id, terminal, nearest_gate, store_identifier);
ALTER TABLE ONLY dft.favorite_airports
    ADD CONSTRAINT favorite_airports_airport_id_fkey FOREIGN KEY (airport_id) REFERENCES dft.airports(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.favorite_airports
    ADD CONSTRAINT favorite_airports_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.favorite_brands
    ADD CONSTRAINT favorite_brands_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES dft.brands(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.favorite_brands
    ADD CONSTRAINT favorite_brands_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.favorite_products
    ADD CONSTRAINT favorite_products_product_id_fkey FOREIGN KEY (product_id) REFERENCES dft.products(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.favorite_products
    ADD CONSTRAINT favorite_products_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.products
    ADD CONSTRAINT products_brand_id_fkey FOREIGN KEY (brand_id) REFERENCES dft.brands(id);
ALTER TABLE ONLY dft.products
    ADD CONSTRAINT products_category_id_fkey FOREIGN KEY (category_id) REFERENCES dft.categories(id);
ALTER TABLE ONLY dft.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.sighting_photos
    ADD CONSTRAINT sighting_photos_sighting_id_fkey FOREIGN KEY (sighting_id) REFERENCES dft.sightings(id) ON DELETE CASCADE;
ALTER TABLE ONLY dft.sighting_photos
    ADD CONSTRAINT sighting_photos_uploaded_by_fkey FOREIGN KEY (uploaded_by) REFERENCES auth.users(id);
ALTER TABLE ONLY dft.sightings
    ADD CONSTRAINT sightings_product_id_fkey FOREIGN KEY (product_id) REFERENCES dft.products(id);
ALTER TABLE ONLY dft.sightings
    ADD CONSTRAINT sightings_store_id_fkey FOREIGN KEY (store_id) REFERENCES dft.stores(id);
ALTER TABLE ONLY dft.sightings
    ADD CONSTRAINT sightings_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);
ALTER TABLE ONLY dft.stores
    ADD CONSTRAINT stores_airport_id_fkey FOREIGN KEY (airport_id) REFERENCES dft.airports(id) ON DELETE CASCADE;

-- ---------- Indexes ----------

CREATE INDEX idx_products_brand_id ON dft.products USING btree (brand_id);
CREATE INDEX idx_products_category_id ON dft.products USING btree (category_id);
CREATE INDEX idx_sighting_photos_sighting_id ON dft.sighting_photos USING btree (sighting_id);
CREATE INDEX idx_sightings_product_id ON dft.sightings USING btree (product_id);
CREATE INDEX idx_sightings_seen_at ON dft.sightings USING btree (seen_at DESC);
CREATE INDEX idx_sightings_store_id ON dft.sightings USING btree (store_id);
CREATE INDEX idx_sightings_user_id ON dft.sightings USING btree (user_id);
CREATE INDEX idx_stores_airport_id ON dft.stores USING btree (airport_id);

-- ---------- Row level security ----------

ALTER TABLE dft.airports ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.favorite_airports ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.favorite_brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.favorite_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.sighting_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.sightings ENABLE ROW LEVEL SECURITY;
ALTER TABLE dft.stores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Airports are publicly readable" ON dft.airports FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Anyone can view all profiles" ON dft.profiles FOR SELECT USING (true);
CREATE POLICY "Authenticated users can create sightings" ON dft.sightings FOR INSERT TO authenticated WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Authenticated users can view airports" ON dft.airports FOR SELECT USING ((auth.role() = 'authenticated'::text));
CREATE POLICY "Authenticated users can view all sightings" ON dft.sightings FOR SELECT USING ((auth.role() = 'authenticated'::text));
CREATE POLICY "Authenticated users can view brands" ON dft.brands FOR SELECT USING ((auth.role() = 'authenticated'::text));
CREATE POLICY "Authenticated users can view categories" ON dft.categories FOR SELECT USING ((auth.role() = 'authenticated'::text));
CREATE POLICY "Authenticated users can view products" ON dft.products FOR SELECT USING ((auth.role() = 'authenticated'::text));
CREATE POLICY "Authenticated users can view stores" ON dft.stores FOR SELECT USING ((auth.role() = 'authenticated'::text));
CREATE POLICY "Brands are publicly readable" ON dft.brands FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Categories are publicly readable" ON dft.categories FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Products are publicly readable" ON dft.products FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Public can read airports" ON dft.airports FOR SELECT TO anon USING (true);
CREATE POLICY "Sighting photos are publicly readable" ON dft.sighting_photos FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Sightings are publicly readable" ON dft.sightings FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Stores are publicly readable" ON dft.stores FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "Users can add their own favorite airports" ON dft.favorite_airports FOR INSERT WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Users can add their own favorite brands" ON dft.favorite_brands FOR INSERT WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Users can add their own favorite products" ON dft.favorite_products FOR INSERT WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Users can delete their own sightings" ON dft.sightings FOR DELETE TO authenticated USING ((auth.uid() = user_id));
CREATE POLICY "Users can insert their own sighting photos" ON dft.sighting_photos FOR INSERT WITH CHECK ((auth.uid() = uploaded_by));
CREATE POLICY "Users can insert their own sightings" ON dft.sightings FOR INSERT WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Users can remove their own favorite airports" ON dft.favorite_airports FOR DELETE USING ((auth.uid() = user_id));
CREATE POLICY "Users can remove their own favorite brands" ON dft.favorite_brands FOR DELETE USING ((auth.uid() = user_id));
CREATE POLICY "Users can remove their own favorite products" ON dft.favorite_products FOR DELETE USING ((auth.uid() = user_id));
CREATE POLICY "Users can update their own profile" ON dft.profiles FOR UPDATE USING ((auth.uid() = id)) WITH CHECK ((auth.uid() = id));
CREATE POLICY "Users can update their own sightings" ON dft.sightings FOR UPDATE TO authenticated USING ((auth.uid() = user_id)) WITH CHECK ((auth.uid() = user_id));
CREATE POLICY "Users can view their own favorite airports" ON dft.favorite_airports FOR SELECT USING ((auth.uid() = user_id));
CREATE POLICY "Users can view their own favorite brands" ON dft.favorite_brands FOR SELECT USING ((auth.uid() = user_id));
CREATE POLICY "Users can view their own favorite products" ON dft.favorite_products FOR SELECT USING ((auth.uid() = user_id));

-- ---------- Grants (only what the app uses) ----------

GRANT SELECT ON dft.airports TO anon;
GRANT SELECT ON dft.airports TO authenticated;
GRANT SELECT ON dft.brands TO authenticated;
GRANT SELECT ON dft.categories TO authenticated;
GRANT SELECT, INSERT, DELETE ON dft.favorite_airports TO authenticated;
GRANT SELECT, INSERT, DELETE ON dft.favorite_brands TO authenticated;
GRANT SELECT, INSERT, DELETE ON dft.favorite_products TO authenticated;
GRANT SELECT ON dft.products TO authenticated;
GRANT SELECT, UPDATE ON dft.profiles TO authenticated;
GRANT SELECT, INSERT ON dft.sighting_photos TO authenticated;
GRANT SELECT, INSERT ON dft.sightings TO authenticated;
GRANT SELECT ON dft.stores TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA dft TO service_role;

-- ---------- Profile on signup ----------

-- auth.users is shared, so this only acts on signups that come from dft
-- (the signup form sends app = 'dft'). Without the check, a signup from any
-- other app would fail, because username is required here.
CREATE FUNCTION dft.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
    AS $$
BEGIN
    IF new.raw_user_meta_data ->> 'app' = 'dft' THEN
        INSERT INTO dft.profiles (id, username, display_name)
        VALUES (
            new.id,
            new.raw_user_meta_data ->> 'username',
            new.raw_user_meta_data ->> 'display_name'
        );
    END IF;
    RETURN new;
END;
$$;
REVOKE EXECUTE ON FUNCTION dft.handle_new_user() FROM PUBLIC;

CREATE TRIGGER dft_on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION dft.handle_new_user();

-- ---------- Storage ----------

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) VALUES
    ('dft-product-images', 'dft-product-images', true, 10485760, '{image/*}'),
    ('dft-sighting-photos', 'dft-sighting-photos', true, 10485760, '{image/*}'),
    ('dft-avatars', 'dft-avatars', true, 10485760, '{image/*}');

CREATE POLICY "dft: Anyone can view avatars" ON storage.objects FOR SELECT USING ((bucket_id = 'dft-avatars'::text));
CREATE POLICY "dft: Anyone can view sighting photos" ON storage.objects FOR SELECT USING ((bucket_id = 'dft-sighting-photos'::text));
CREATE POLICY "dft: Authenticated users can upload sighting photos" ON storage.objects FOR INSERT TO authenticated WITH CHECK ((bucket_id = 'dft-sighting-photos'::text));
CREATE POLICY "dft: Users can delete their own sighting photos" ON storage.objects FOR DELETE TO authenticated USING (((bucket_id = 'dft-sighting-photos'::text) AND (owner = auth.uid())));
CREATE POLICY "dft: Users can update their own avatar" ON storage.objects FOR UPDATE TO authenticated USING (((bucket_id = 'dft-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));
CREATE POLICY "dft: Users can upload their own avatar" ON storage.objects FOR INSERT TO authenticated WITH CHECK (((bucket_id = 'dft-avatars'::text) AND ((storage.foldername(name))[1] = (auth.uid())::text)));
