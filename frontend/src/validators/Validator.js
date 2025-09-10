export function validateClient(client) {
    const errors = {};
    if (!client.name || !client.name.trim()) {
        errors.name = ["Le nom est requis"];
    }
    if (!client.email || !client.email.trim()) {
        errors.email = ["L'email est requis"];
    }
    else if (!/\S+@\S+\.\S+/.test(client.email)) {
        errors.email = ["L'email n'est pas valide"];
    }
    if (!client.phone || !client.phone.trim()) {
        errors.phone = ["Le téléphone est requis"];
    } else if (!/^[0-9]{8,15}$/.test(client.phone)) {
        errors.phone = ["Le téléphone doit être un numéro valide"];
    }
    if (!client.address || !client.address.trim()) {
        errors.address = ["L'adresse est requise"];
    }
    return errors;
}
export function validateService(service) {
    const errors = {};

    if (!service.name || !service.name.trim()) {
        errors.name = ["Le nom est requis"];
    }

    if (service.unit_cost === undefined || service.unit_cost === null || service.unit_cost.toString().trim() === "") {
        errors.unit_cost = ["Le coût unitaire est requis"];
    } else if (isNaN(parseFloat(service.unit_cost))) {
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
    if (equipement.unit_cost === undefined || equipement.unit_cost === null || equipement.unit_cost.toString().trim() === "") {
        errors.unit_cost = ["Le coût unitaire est requis"];
    } else if (isNaN(parseFloat(equipement.unit_cost))) {
        errors.unit_cost = ["Le coût unitaire doit être un nombre"];
    } else if (parseFloat(equipement.unit_cost) < 0) {
        errors.unit_cost = ["Le coût unitaire doit être positif"];
    }

    // تحقق من quantity
    if (equipement.quantity === undefined || equipement.quantity === null || equipement.quantity.toString().trim() === "") {
        errors.quantity = ["La quantité est requise"];
    } else if (!Number.isInteger(Number(equipement.quantity))) {
        errors.quantity = ["La quantité doit être un entier"];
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

    // description -> لا داعي للتحقق لأنها nullable

    // number
    if (!devis.number || !devis.number.trim()) {
        errors.number = ['Le numéro du devis est requis'];
    }

     // تحقق من tva_rate
    if (devis.tva_rate === undefined || devis.tva_rate === null || devis.tva_rate.toString().trim() === "") {
        errors.unit_cost = ["Le Tva est requis"];
    } else if (isNaN(parseFloat(devis.tva_rate))) {
        errors.unit_cost = ["Le Tva doit être un nombre"];
    } else if (parseFloat(devis.tva_rate) < 0) {
        errors.tva_rate = ["Le Tva doit être positif"];
    }
    // date
    if (!devis.date) {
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
        } else if (project.start_date && new Date(project.end_date) < new Date(project.start_date)) {
            errors.end_date = ["La date de fin doit être après la date de début"];
        }
    }

    return errors;
}
export function validateDevisDetailAddService(devisDetail) {
    const errors = {};

    if (!devisDetail.devis_id) {
        errors.devis_id = ["Devis ID is required."];
    }

    if (!["Service", "Equipment"].includes(devisDetail.item_type)) {
        errors.item_type = ["Item type must be Service or Equipment."];
    }

    if (!devisDetail.item_id || isNaN(devisDetail.item_id)) {
        errors.item_id = ["Item ID must be a valid number."];
    }

    /*if (devisDetail.description && typeof devisDetail.description !== "string") {
    errors.description = "Description must be text.";
    }
    if (devisDetail.unit_price === undefined || devisDetail.unit_price === null || isNaN(devisDetail.unit_price) || devisDetail.unit_price < 0) {
        errors.unit_price = ["Unit price must be a number greater than or equal to 0."];
    }
    if (!devisDetail.quantity || isNaN(devisDetail.quantity) || devisDetail.quantity < 1) {
        errors.quantity = ["Quantity must be a number greater than or equal to 1."];
    }
    */
        // تحقق من quantity
    if (devisDetail.quantity === undefined || devisDetail.quantity === null || devisDetail.quantity.toString().trim() === "") {
        errors.quantity = ["La quantité est requise"];
    } else if (!Number.isInteger(Number(devisDetail.quantity))) {
        errors.quantity = ["La quantité doit être un entier"];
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
