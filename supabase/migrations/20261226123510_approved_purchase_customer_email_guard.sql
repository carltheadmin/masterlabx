-- Enforce delivery-email ownership independently when a signed-in customer
-- chooses a different verified account email for delivery.
create unique index if not exists orders_one_approved_purchase_per_product_customer_email
  on public.orders (product_id, lower(btrim(customer_email)))
  where product_id is not null
    and nullif(btrim(customer_email), '') is not null
    and status in ('verified', 'delivered');
