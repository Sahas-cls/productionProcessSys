const db = require("../models");

// Deletes one record, or refuses with the reason while other records use it.
// links: every table with a foreign key to it, as [model, column, name]. The
// database would delete those rows, and everything below them, without asking.
// A link through another table also gives its include as a fourth value.
// beforeDelete: runs in the same transaction, once nothing uses the record.
module.exports = async ({ model, id, name, links, beforeDelete }) => {
  await db.sequelize.transaction(async (transaction) => {
    // Locking the row makes other requests wait before they can link a new
    // record to it, so the counts stay true until it is deleted
    const record = await model.findByPk(id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!record) {
      const error = new Error(`This ${name} no longer exists`);
      error.status = 404;
      throw error;
    }

    const linked = [];
    for (const [linkedModel, column, linkedName, include] of links) {
      const count = await linkedModel.count({
        where: { [column]: id },
        include,
        transaction,
      });
      if (count > 0) {
        linked.push(`${count} ${linkedName}${count === 1 ? "" : "s"}`);
      }
    }
    if (linked.length > 0) {
      const error = new Error(
        `This ${name} can't be deleted because it still has ${linked.join(", ")}. Reassign or remove them first.`,
      );
      error.status = 409;
      throw error;
    }

    await beforeDelete?.(record, transaction);
    await record.destroy({ transaction });
  });
};
