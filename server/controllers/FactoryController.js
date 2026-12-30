const { where } = require("sequelize");
const db = require("../models");
const Department = db.Department;
const User = db.User;
const Style = db.Style;
const Factory = db.Factory;
const { Sequelize } = require("sequelize");

// to get all factories
exports.getFactories = async (req, res, next) => {
  try {
    const factories = await Factory.findAll();

    return res.status(200).json({
      success: true,
      data: factories,
    });
  } catch (error) {
    next(error);
  }
};

// to create new factory
exports.createFactory = async (req, res, next) => {
  console.log(req.user.userRole);
  if (req.user.userRole !== "Admin" && req.user.userRole !== "SuperAdmin") {
    const error = new Error("Forbidden: Only Admins can create factories");
    error.status = 403;
    throw error;
  }

  // Start a transaction
  const t = await db.sequelize.transaction();

  try {
    const { factoryCode, factoryName, userId } = req.body;

    // Check if factory code already exists
    const existingFactory = await Factory.findOne({
      where: { factory_code: factoryCode },
      transaction: t,
    });

    if (existingFactory) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: "Factory with this code already exists",
      });
    }

    // Create new factory within transaction
    const newFactory = await Factory.create(
      {
        factory_code: factoryCode,
        factory_name: factoryName,
        created_by: parseInt(userId),
      },
      { transaction: t },
    );

    // Create initial departments
    const initialDepartments = [
      {
        department_name: "IE Department",
        factory_id: newFactory.factory_id,
      },
      {
        department_name: "Mechanical Department",
        factory_id: newFactory.factory_id,
      },
    ];

    const createdDepartments = await Department.bulkCreate(initialDepartments, {
      transaction: t,
    });

    // Commit the transaction
    await t.commit();

    // Return success response with factory and departments
    return res.status(201).json({
      success: true,
      message: "Factory created successfully with initial departments",
      data: {
        factory: newFactory,
        departments: createdDepartments,
      },
    });
  } catch (error) {
    // Rollback transaction on error
    await t.rollback();
    next(error);
  }
};

// edit factory
exports.updateFactory = async (req, res, next) => {
  if (req.user.userRole !== "Admin" && req.user.userRole !== "SuperAdmin") {
    const error = new Error("Not enough permission to perform this action");
    error.status = 403;
    throw error;
  }
  // console.log(req.body);
  try {
    const { id } = req.params;
    // console.log("current id:", id);
    const { factoryCode, factoryName } = req.body;
    // console.log(req.body);

    // Find the factory to update
    const factory = await Factory.findByPk(id);
    if (!factory) {
      return res.status(404).json({
        success: false,
        message: "Factory not found",
      });
    }

    // Check if new factory code already exists (excluding current factory)
    if (factoryCode !== factory.factory_code) {
      const existingFactory = await Factory.findOne({
        where: { factory_code: factoryCode },
      });
      if (existingFactory) {
        return res.status(409).json({
          success: false,
          message: "Another factory with this code already exists",
        });
      }
    }

    // Update the factory
    await Factory.update(
      {
        factory_code: factoryCode,
        factory_name: factoryName,
      },
      {
        where: {
          factory_id: id,
        },
      },
    );
    // console.log(`${id} update success`);
    return res.status(200).json({
      success: true,
      message: "Factory updated successfully",
      data: factory,
    });
  } catch (error) {
    next(error);
  }
};

// Every table with a foreign key to factories. The database would delete these
// rows together with the factory. Operation bulletins, layouts and media belong
// to a style, so counting styles covers them.
const countLinkedRecords = async (factoryId, transaction) => {
  const links = [
    [Department, "factory_id", "department"],
    [User, "user_factory", "user"],
    [Style, "factory_id", "style"],
  ];
  const linked = [];
  for (const [model, column, name] of links) {
    const count = await model.count({
      where: { [column]: factoryId },
      transaction,
    });
    if (count > 0) linked.push(`${count} ${name}${count === 1 ? "" : "s"}`);
  }
  return linked;
};

// delete a factory
exports.deleteFactory = async (req, res, next) => {
  try {
    // 🛡️ Permission check
    if (req?.user?.userRole !== "Admin" && req.user.userRole !== "SuperAdmin") {
      const error = new Error(
        "You don't have permission to perform this action",
      );
      error.status = 401;
      throw error;
    }

    const { id } = req.params;

    await db.sequelize.transaction(async (transaction) => {
      // Locking the row makes other requests wait before they can link a new
      // record to this factory, so the counts stay true until it is deleted
      const factory = await Factory.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });

      if (!factory) {
        const error = new Error("Factory not found");
        error.status = 404;
        throw error;
      }

      const linked = await countLinkedRecords(factory.factory_id, transaction);
      if (linked.length > 0) {
        const error = new Error(
          `This factory can't be deleted because it still has ${linked.join(", ")}. Reassign or remove them first.`,
        );
        error.status = 409;
        throw error;
      }

      await factory.destroy({ transaction });
    });

    res.status(200).json({
      status: "success",
      message: "Factory deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
