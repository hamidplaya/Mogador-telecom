export function validateClient(client) {
    const errors = {};
    if (!client.name || !client.name.trim()) {
        errors.name = ["Le nom est requis"];
    }
    if (client.email || client.email.trim()) {
        if (!/\S+@\S+\.\S+/.test(client.email)) {
            errors.email = ["L'email n'est pas valide"];
        }
    }

    if (client.phone || client.phone.trim()) {
        if (!/^[0-9]{8,15}$/.test(client.phone)) {
            errors.phone = ["Le téléphone doit être un numéro valide"];
        }
    }
    return errors;
}
export function validateUser(user, isEditing = false) {
    const errors = {};

    if (!user.name || !user.name.trim()) {
        errors.name = ["Le nom est requis"];
    }

    if (user.email && user.email.trim()) {
        if (!/\S+@\S+\.\S+/.test(user.email)) {
            errors.email = ["L'email n'est pas valide"];
        }
    } else {
        errors.email = ["L'email est requis"];
    }

    // أثناء الإضافة: الباسورد مطلوب
    if (!isEditing) {
        if (!user.password || user.password.length < 8) {
            errors.password = ["Le mot de passe doit contenir au moins 8 caractères"];
        }
    } else {
        // أثناء التعديل: الباسورد اختياري لكن إن وُجد يكون >= 8
        if (user.password && user.password.length < 8) {
            errors.password = ["Le mot de passe doit contenir au moins 8 caractères"];
        }
    }

    if (!user.role) {
        errors.role = ["Le rôle est requis"];
    }

    return errors;
}
export function validateTechnician(technician) {
    const errors = {};
    if (!technician.name || !technician.name.trim()) {
        errors.name = ["Le nom est requis"];
    }
    if (!technician.type_level || !technician.type_level.trim()) {
        errors.type_level = ["Le type est requis"];
    }
    if (technician.email || technician.email.trim()) {
        if (!/\S+@\S+\.\S+/.test(technician.email)) {
            errors.email = ["L'email n'est pas valide"];
        }
    }
    if (technician.phone || technician.phone.trim()) {
        if (!/^[0-9]{8,15}$/.test(technician.phone)) {
            errors.phone = ["Le téléphone doit être un numéro valide"];
        }
    }

    return errors;
}

export function validateService(service) {
    const errors = {};

    if (!service.name || !service.name.trim()) {
        errors.name = ["Le nom est requis"];
    }

    if (isNaN(parseFloat(service.unit_cost))) {
        errors.unit_cost = ["Le coût unitaire doit être un nombre"];
    } else if (parseFloat(service.unit_cost) < 0) {
        errors.unit_cost = ["Le coût unitaire doit être positif"];
    }

    return errors;
}
export function validateEquipement(equipement) {
    const errors = {};

    // تحقق من name
    if (!equipement.name || !equipement.name.trim()) {
        errors.name = ["Le nom est requis"];
    } else if (equipement.name.length > 255) {
        errors.name = ["Le nom ne doit pas dépasser 255 caractères"];
    }

    // تحقق من unit_cost
    if (isNaN(parseFloat(equipement.unit_cost))) {
        errors.unit_cost = ["Le coût unitaire doit être un nombre"];
    } else if (parseFloat(equipement.unit_cost) < 0) {
        errors.unit_cost = ["Le coût unitaire doit être positif"];
    }

    // تحقق من quantity
    if (isNaN(parseFloat(equipement.quantity))) {
        errors.quantity = ["La quantité doit être un nombre"];
    } else if (Number(equipement.quantity) < 0) {
        errors.quantity = ["La quantité doit être positive"];
    }

    return errors;
}

export function validateVehicle(vehicle) {
  const errors = {};

  // name: مطلوب + نص + max 50
  if (!vehicle.name || !vehicle.name.trim()) {
    errors.name = ["Le nom est requis"];
  } else if (vehicle.name.length > 50) {
    errors.name = ["Le nom ne doit pas dépasser 50 caractères"];
  }

  // license_plate: اختياري + نص + max 25
  if (vehicle.license_plate) {
    if (vehicle.license_plate.length > 25) {
      errors.license_plate = ["Le numéro d'immatriculation ne doit pas dépasser 25 caractères"];
    }
  }

  // description: اختياري + نص (عادة لا تحتاج تحقق إضافي هنا)
  if (vehicle.description && typeof vehicle.description !== "string") {
    errors.description = ["La description doit être une chaîne de caractères"];
  }

  return errors;
}
export function validateDevis(devis) {
    const errors = {};

    // client_id
    if (!devis.client_id) {
        errors.client_id = ['Le client est requis'];
    }

    // project_name
    if (!devis.name || !devis.name.trim()) {
        errors.name = ['Le nom du projet est requis'];
    } else if (devis.name.length > 50) {
        errors.name = ['Le nom du projet doit être au maximum de 50 caractères'];
    }

    // number
    if (!devis.number || !devis.number.trim()) {
        errors.number = ['Le numéro du devis est requis'];
    }

    // tva_rate
    if (
        devis.tva_rate === undefined ||
        devis.tva_rate === null ||
        devis.tva_rate.toString().trim() === ""
    ) {
        errors.tva_rate = ["Le Tva est requis"];
    } else if (isNaN(parseFloat(devis.tva_rate))) {
        errors.tva_rate = ["Le Tva doit être un nombre"];
    } else if (parseFloat(devis.tva_rate) < 0) {
        errors.tva_rate = ["Le Tva doit être positif"];
    }

    // date
    if (!devis.date) {
        errors.date = ['La date est requise'];
    }

    // ---- Nouveau: expiration_days (nombre de jours) ----
    if (devis.expiration_days !== undefined && devis.expiration_days !== null) {
        const days = parseInt(devis.expiration_days, 10);

        if (Number.isNaN(days)) {
            errors.expiration_days = ["Le nombre de jours doit être un nombre"];
        } else if (days < 0) {
            errors.expiration_days = ["Le nombre de jours doit être positif ou nul"];
        }
    }

    // ---- Nouveau: expiration_date ----
    if (devis.expiration_date) {
        const start = new Date(devis.date);
        const exp = new Date(devis.expiration_date);

        if (Number.isNaN(exp.getTime())) {
            errors.expiration_date = ["La date d'expiration n'est pas valide"];
        } else if (!Number.isNaN(start.getTime()) && exp < start) {
            errors.expiration_date = [
                "La date d'expiration doit être supérieure ou égale à la date du devis",
            ];
        }
    }

    return errors;
}
export function validatePurchaseOrder(purchaseorder) {
    const errors = {};

    // client_id
    if (!purchaseorder.client_id) {
        errors.client_id = ['Le client est requis'];
    }

    // project_name
    if (!purchaseorder.name || !purchaseorder.name.trim()) {
        errors.name = ['Le nom du projet est requis'];
    } else if (purchaseorder.name.length > 50) {
        errors.name = ['Le nom du projet doit être au maximum de 50 caractères'];
    }

    // number
    if (!purchaseorder.number || !purchaseorder.number.trim()) {
        errors.number = ['Le numéro du Bon de commande est requis'];
    }

    // tva_rate
    if (
        purchaseorder.tva_rate === undefined ||
        purchaseorder.tva_rate === null ||
        purchaseorder.tva_rate.toString().trim() === ""
    ) {
        errors.tva_rate = ["Le Tva est requis"];
    } else if (isNaN(parseFloat(purchaseorder.tva_rate))) {
        errors.tva_rate = ["Le Tva doit être un nombre"];
    } else if (parseFloat(purchaseorder.tva_rate) < 0) {
        errors.tva_rate = ["Le Tva doit être positif"];
    }

    // date
    if (!purchaseorder.date) {
        errors.date = ['La date est requise'];
    }

    return errors;
}
export function validateDeliveryNote(deliverynote) {
    const errors = {};

    // client_id
    if (!deliverynote.client_id) {
        errors.client_id = ['Le client est requis'];
    }

    // project_name
    if (!deliverynote.name || !deliverynote.name.trim()) {
        errors.name = ['Le nom du projet est requis'];
    } else if (deliverynote.name.length > 50) {
        errors.name = ['Le nom du projet doit être au maximum de 50 caractères'];
    }

    // number
    if (!deliverynote.number || !deliverynote.number.trim()) {
        errors.number = ['Le numéro du Bon de livraison est requis'];
    }
    // date
    if (!deliverynote.date) {
        errors.date = ['La date est requise'];
    }

    return errors;
}
export function validateProjectTask(task) {
    const errors = {};

    // project_id
    if (!task.project_id) {
        errors.project_id = ['Le projet est requis'];
    }

    // technician_id
    if (!task.technician_id) {
        errors.technician_id = ['Le technicien est requis'];
    }

    // task_date
    if (!task.task_date || !task.task_date.trim()) {
        errors.task_date = ['La date est requise'];
    }

    // description (nullable, optional max:500)
    if (task.description && task.description.length > 500) {
        errors.description = ['La description ne doit pas dépasser 500 caractères'];
    }

    // hours_worked
    if (task.hours_worked === undefined || task.hours_worked === null || task.hours_worked === "") {
        errors.hours_worked = ['Le nombre d’heures est requis'];
    } else if (isNaN(parseFloat(task.hours_worked))) {
        errors.hours_worked = ['Le nombre d’heures doit être un nombre'];
    } else if (parseFloat(task.hours_worked) < 0) {
        errors.hours_worked = ['Le nombre d’heures doit être positif'];
    }

    // hourly_rate
    if (task.hourly_rate === undefined || task.hourly_rate === null || task.hourly_rate === "") {
        errors.hourly_rate = ['Le taux horaire est requis'];
    } else if (isNaN(parseFloat(task.hourly_rate))) {
        errors.hourly_rate = ['Le taux horaire doit être un nombre'];
    } else if (parseFloat(task.hourly_rate) < 0) {
        errors.hourly_rate = ['Le taux horaire doit être positif'];
    }

    return errors;
}
export function validateAdvance(Advance) {
    const errors = {};

    // technician_id
    if (!Advance.technician_id) {
        errors.technician_id = ['Le technicien est requis'];
    }

    // date
    if (!Advance.date || !Advance.date.trim()) {
        errors.task_date = ['La date est requise'];
    }

    // amount_given
    if (Advance.amount_given === undefined || Advance.amount_given === null || Advance.amount_given === "") {
        errors.amount_given = ['Le montant est requis'];
    } else if (isNaN(parseFloat(Advance.amount_given))) {
        errors.amount_given = ['Le montant doit être un nombre'];
    } else if (parseFloat(Advance.amount_given) <= 0) {
        errors.amount_given = ['Le montant doit être supérieur à zéro'];
    }

    return errors;
}
export function validateBankAccount(BankAccount) {
    const errors = {};

    // name
    if (!BankAccount.name || !BankAccount.name.trim()) {
        errors.name = ['Le titulaire de Bon de Compte bancaire est requis'];
    }
    // bank_name
    if (!BankAccount.bank_name || !BankAccount.bank_name.trim()) {
        errors.bank_name = ['Le nom de Bon de la banque est requis'];
    }
    // account_number
    if (!BankAccount.account_number || !BankAccount.account_number.trim()) {
        errors.account_number = ['Le Numéro de compte est requis'];
    }

    return errors;
}
export function validateTransaction(Transaction) {
    const errors = {};
    // bank_account_id
    if (!Transaction.bank_account_id) {
        errors.bank_account_id = ['ID de la banque est requis'];
    }
    // transaction_date
    if (!Transaction.transaction_date || !Transaction.transaction_date.trim()) {
        errors.transaction_date = ['La date de transaction est requise'];
    }
    // amount
    if (Transaction.amount === undefined || Transaction.amount === null || Transaction.amount === "") {
        errors.amount = ['Le montant  est requis'];
    } else if (isNaN(parseFloat(Transaction.amount))) {
        errors.amount = ['Le montant doit être un nombre'];
    } else if (parseFloat(Transaction.amount) <= 0) {
        errors.amount = ['Le montant doit être supérieur à zéro'];
    }

    return errors;
}
export function validateFuelVoucher(FuelVoucher) {
    const errors = {};

    // technician_id
    if (!FuelVoucher.technician_id) {
        errors.technician_id = ['Le technicien est requis'];
    }
    // vehicle_id
    if (!FuelVoucher.vehicle_id) {
        errors.vehicle_id = ['La Véhicule est requis'];
    }
    // voucher_number
    if (!FuelVoucher.voucher_number || !FuelVoucher.voucher_number.trim()) {
        errors.FuelVoucher = ['Le numéro de Bon de carburant est requis'];
    }
    // date
    if (!FuelVoucher.voucher_date || !FuelVoucher.voucher_date.trim()) {
        errors.voucher_date = ['La date est requise'];
    }

    // quantity_liters
    /*if (FuelVoucher.quantity_liters === undefined || FuelVoucher.quantity_liters === null || FuelVoucher.quantity_liters === "") {
        errors.quantity_liters = ['La quantité litres est requis'];
    } else */
    if (isNaN(parseFloat(FuelVoucher.quantity_liters))) {
        errors.quantity_liters = ['La quantité litres doit être un nombre'];
    }
    /*else if (parseFloat(FuelVoucher.quantity_liters) <= 0) {
        errors.quantity_liters = ['La quantité litres doit être supérieur à zéro'];
    }*/

    // unit_price
    /*if (FuelVoucher.unit_price === undefined || FuelVoucher.unit_price === null || FuelVoucher.unit_price === "") {
        errors.unit_price = ['Le prix unitaire  est requis'];
    } else */
    if (isNaN(parseFloat(FuelVoucher.unit_price))) {
        errors.unit_price = ['Le prix unitaire doit être un nombre'];
    }
    /*else if (parseFloat(FuelVoucher.unit_price) <= 0) {
        errors.unit_price = ['Le prix unitaire doit être supérieur à zéro'];
    }*/
    // total_amount
    if (FuelVoucher.total_amount === undefined || FuelVoucher.total_amount === null || FuelVoucher.total_amount === "") {
        errors.total_amount = ['Le montant total  est requis'];
    } else if (isNaN(parseFloat(FuelVoucher.total_amount))) {
        errors.total_amount = ['Le montant total doit être un nombre'];
    } else if (parseFloat(FuelVoucher.total_amount) <= 0) {
        errors.total_amount = ['Le montant total doit être supérieur à zéro'];
    }

    return errors;
}
export function validateProjectExpense(expense) {
  const errors = {};

  // ✅ project_id
  if (!expense.project_id) {
    errors.project_id = ["Le projet est requis"];
  }

  // ✅ type (obligatoire et limité à valeurs معينة)
  const validTypes = ["Service", "Equipment", "Material", "Transport", "Other"];
  if (!expense.type || !validTypes.includes(expense.type)) {
    errors.type = ["Le type est requis et doit être valide"];
  }

  // ✅ title (nullable mais max 50 caractères)
  if (expense.title && expense.title.length > 50) {
    errors.title = ["Le titre ne doit pas dépasser 50 caractères"];
  }

  // ✅ description (nullable) => لا تحقق

  // ✅ amount (obligatoire et nombre >= 0)
  if (expense.amount === undefined || expense.amount === null || expense.amount === "") {
    errors.amount = ["Le montant est requis"];
  } else if (isNaN(expense.amount)) {
    errors.amount = ["Le montant doit être un nombre"];
  } else if (parseFloat(expense.amount) < 0) {
    errors.amount = ["Le montant doit être positif"];
  }

  // ✅ expense_date (obligatoire)
  if (!expense.expense_date) {
    errors.expense_date = ["La date de la dépense est requise"];
  }

  return errors;
}
export function validateProject(project) {
    const errors = {};

    if (!project.client_id) {
        errors.client_id = ["Le client est requis"];
    }

    if (!project.name || !project.name.trim()) {
        errors.name = ["Le nom du projet est requis"];
    }

    if (project.total_cost !== undefined && (isNaN(project.total_cost) || project.total_cost < 0)) {
        errors.total_cost = ["Le coût total doit être un nombre positif"];
    }

    if (project.total_expenses !== undefined && (isNaN(project.total_expenses) || project.total_expenses < 0)) {
        errors.total_expenses = ["Les dépenses doivent être un nombre positif"];
    }

    if (project.start_date && isNaN(Date.parse(project.start_date))) {
        errors.start_date = ["La date de début n'est pas valide"];
    }

    if (project.end_date) {
        if (isNaN(Date.parse(project.end_date))) {
            errors.end_date = ["La date de fin n'est pas valide"];
        } else if (
            project.start_date &&
            new Date(project.end_date) < new Date(project.start_date) // < (strict)
        ) {
            errors.end_date = ["La date de fin doit être après ou égale à la date de début"];
        }
    }

    return errors;
}
export function validateInvoice(invoice) {
    const errors = {};

    // Validate Devis: either single or multiple
    if (invoice.devis_id && invoice.devis_id !== "") {
        // ok
    } else if (invoice.devis_ids && invoice.devis_ids.length > 0) {
        // ok
    } else {
        errors.devis_id = ["Le devis est requis"];
    }

    // Number required
    if (!invoice.number || !invoice.number.trim()) {
        errors.number = ["Le numero du facture est requis"];
    }

    // Total amount validation
    if (
        invoice.total_amount !== undefined &&
        (isNaN(invoice.total_amount) || invoice.total_amount < 0)
    ) {
        errors.total_amount = ["Le Montant doivent être un nombre positif"];
    }

    // Date validation
    if (invoice.date && isNaN(Date.parse(invoice.date))) {
        errors.date = ["La date n'est pas valide"];
    }

    // ✅ Type validation (HT or TTC فقط)
    if (!invoice.type || !["HT", "TTC"].includes(invoice.type)) {
        errors.type = ["Le type doit être HT ou TTC"];
    }

    return errors;
}

export function validatePayment(payment) {

    const errors = {};

    // ✅ تحقق من الفاتورة
    if (!payment.invoice_id) {
        errors.invoice_id = ["La facture est requise"];
    }

    // ✅ تحقق من المبلغ
    if (!payment.amount || isNaN(payment.amount) || Number(payment.amount) <= 0) {
        errors.amount = ["Le montant est requis et doit être supérieur à 0"];
    }

    // ✅ تحقق من تاريخ الدفع
    if (!payment.payment_date) {
        errors.payment_date = ["La date de paiement est requise"];
    }

    // ✅ تحقق من وسيلة الدفع
    if (!payment.method) {
        errors.method = ["La méthode de paiement est requise"];
    }

    // ⬇️ تحقق إضافي حسب طريقة الدفع
    switch (payment.method) {
        case "check":
            if (!payment.check_number) {
                errors.check_number = ["Le numéro du chèque est requis"];
            }
            if (!payment.bank_name) {
                errors.bank_name = ["Le nom de la banque est requis"];
            }
            if (!payment.issue_date) {
                errors.issue_date = ["La date d’émission est requise"];
            }
            if (!payment.due_date) {
                errors.due_date = ["La date d’échéance est requise"];
            }
            break;

        case "bill":
            if (!payment.bill_number) {
                errors.bill_number = ["Le numéro de la traite est requis"];
            }
            if (!payment.issue_date) {
                errors.issue_date = ["La date d’émission est requise"];
            }
            if (!payment.due_date) {
                errors.due_date = ["La date d’échéance est requise"];
            }
            break;

        case "bank":
            if (!payment.bank_name) {
                errors.bank_name = ["Le nom de la banque est requis"];
            }
            if (!payment.transaction_number) {
                errors.transaction_number = ["Le numéro de transaction est requis"];
            }
            if (!payment.transfer_date) {
                errors.transfer_date = ["La date de virement est requise"];
            }
            break;

        case "card":
            if (!payment.card_number) {
                errors.card_number = ["Le numéro de carte est requis"];
            }
            if (!payment.card_holder) {
                errors.card_holder = ["Le nom du titulaire est requis"];
            }
            if (!payment.expiry_date) {
                errors.expiry_date = ["La date d’expiration est requise"];
            }
            break;

        default:
            break;
    }
    console.log(errors)
    return errors;
}
export function validateDevisDetailAddService(devisDetail) {
    const errors = {};

    if (!devisDetail.devis_id) {
        errors.devis_id = ["Devis ID est requise.."];
    }

    if (!["Service", "Equipment"].includes(devisDetail.item_type)) {
        errors.item_type = ["Le type d'élément doit être Service ou Équipement."];
    }

    if (!devisDetail.item_id || isNaN(devisDetail.item_id)) {
        errors.item_id = ["Item ID doit être un numéro valide."];
    }
        // تحقق من quantity
    if (devisDetail.quantity === undefined || devisDetail.quantity === null || devisDetail.quantity.toString().trim() === "") {
        errors.quantity = ["La quantité est requise"];
    } else if (isNaN(parseFloat(devisDetail.quantity))) {
        errors.quantity = ["La quantité doit être un nombre"];
    } else if (Number(devisDetail.quantity) < 0) {
        errors.quantity = ["La quantité doit être positive"];
    }

    // تحقق من unit_cost
    if (devisDetail.unit_price === undefined || devisDetail.unit_price === null || devisDetail.unit_price.toString().trim() === "") {
        errors.unit_price = ["Le coût unitaire est requis"];
    } else if (isNaN(parseFloat(devisDetail.unit_price))) {
        errors.unit_price = ["Le coût unitaire doit être un nombre"];
    } else if (parseFloat(devisDetail.unit_price) < 0) {
        errors.unit_price = ["Le coût unitaire doit être positif"];
    }

    return errors;
}
export function validatePurchaseOrderItem(purchaseOrderItem) {
    const errors = {};

    if (!purchaseOrderItem.purchase_order_id) {
        errors.purchase_order_id = ["Bon de commande ID est requise.."];
    }

    if (!["Service", "Equipment"].includes(purchaseOrderItem.item_type)) {
        errors.item_type = ["Le type d'élément doit être Service ou Équipement."];
    }

    if (!purchaseOrderItem.item_id || isNaN(purchaseOrderItem.item_id)) {
        errors.item_id = ["Item ID doit être un numéro valide."];
    }
        // تحقق من quantity
    if (purchaseOrderItem.quantity === undefined || purchaseOrderItem.quantity === null || purchaseOrderItem.quantity.toString().trim() === "") {
        errors.quantity = ["La quantité est requise"];
    } else if (isNaN(parseFloat(purchaseOrderItem.quantity))) {
        errors.quantity = ["La quantité doit être un nombre"];
    } else if (Number(purchaseOrderItem.quantity) < 0) {
        errors.quantity = ["La quantité doit être positive"];
    }

    // تحقق من unit_cost
    if (purchaseOrderItem.unit_price === undefined || purchaseOrderItem.unit_price === null || purchaseOrderItem.unit_price.toString().trim() === "") {
        errors.unit_price = ["Le coût unitaire est requis"];
    } else if (isNaN(parseFloat(purchaseOrderItem.unit_price))) {
        errors.unit_price = ["Le coût unitaire doit être un nombre"];
    } else if (parseFloat(purchaseOrderItem.unit_price) < 0) {
        errors.unit_price = ["Le coût unitaire doit être positif"];
    }

    return errors;
}
export function validateDeliveryNoteItem(deliveryNoteItem) {
    const errors = {};

    if (!deliveryNoteItem.delivery_note_id) {
        errors.delivery_note_id = ["Bon de livraison ID est requise.."];
    }

    if (!["Service", "Equipment"].includes(deliveryNoteItem.item_type)) {
        errors.item_type = ["Le type d'élément doit être Service ou Équipement."];
    }

    if (!deliveryNoteItem.item_id || isNaN(deliveryNoteItem.item_id)) {
        errors.item_id = ["Item ID doit être un numéro valide."];
    }
        // تحقق من quantity
    if (deliveryNoteItem.quantity === undefined || deliveryNoteItem.quantity === null || deliveryNoteItem.quantity.toString().trim() === "") {
        errors.quantity = ["La quantité est requise"];
    } else if (isNaN(parseFloat(deliveryNoteItem.quantity))) {
        errors.quantity = ["La quantité doit être un nombre"];
    } else if (Number(deliveryNoteItem.quantity) < 0) {
        errors.quantity = ["La quantité doit être positive"];
    }

    // تحقق من unit_cost
    if (deliveryNoteItem.unit_price === undefined || deliveryNoteItem.unit_price === null || deliveryNoteItem.unit_price.toString().trim() === "") {
        errors.unit_price = ["Le coût unitaire est requis"];
    } else if (isNaN(parseFloat(deliveryNoteItem.unit_price))) {
        errors.unit_price = ["Le coût unitaire doit être un nombre"];
    } else if (parseFloat(deliveryNoteItem.unit_price) < 0) {
        errors.unit_price = ["Le coût unitaire doit être positif"];
    }

    return errors;
}
