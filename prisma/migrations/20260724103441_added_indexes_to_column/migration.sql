-- CreateIndex
CREATE INDEX "Notification_type_orderId_clientId_washerId_idx" ON "Notification"("type", "orderId", "clientId", "washerId");

-- CreateIndex
CREATE INDEX "Order_orderId_statusId_clientId_washerId_idx" ON "Order"("orderId", "statusId", "clientId", "washerId");

-- CreateIndex
CREATE INDEX "OrderItem_orderId_idx" ON "OrderItem"("orderId");

-- CreateIndex
CREATE INDEX "Payment_transactionId_statusId_orderId_idx" ON "Payment"("transactionId", "statusId", "orderId");

-- CreateIndex
CREATE INDEX "User_statusId_roleId_idx" ON "User"("statusId", "roleId");
