const createStatusFilter = async (items, collection, currentStatus) => {
  const [activeCount, inactiveCount] = await Promise.all([
    items.countDocuments({status: "active"}),
    items.countDocuments({status: "inactive"})
  ]);

  return [
    { name: "All", 
      count: activeCount + inactiveCount,
      link: `/admin/${collection}/all`,
      class: currentStatus === undefined || currentStatus === "all" ? "active" : "",
    },
    { name: "Active",
      count: activeCount,
      link: `/admin/${collection}/active`,
      class: currentStatus === "active" ? "active" : ""
    },
    { name: "Inactive",
      count: inactiveCount,
      link: `/admin/${collection}/inactive`,
      class: currentStatus === "inactive" ? "active" : ""
    }
  ]
};

module.exports = {
  createStatusFilter
}