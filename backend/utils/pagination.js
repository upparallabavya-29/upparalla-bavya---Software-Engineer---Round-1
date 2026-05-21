const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const buildPaginationMeta = (total, page, limit) => {
  const totalPages = Math.ceil(total / limit);
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};

const buildSortOptions = (sortBy = 'createdAt', sortOrder = 'desc') => {
  const allowedOrders = ['asc', 'desc'];
  const order = allowedOrders.includes(sortOrder.toLowerCase()) ? sortOrder.toLowerCase() : 'desc';
  return { [sortBy]: order === 'asc' ? 1 : -1 };
};

module.exports = { getPagination, buildPaginationMeta, buildSortOptions };
