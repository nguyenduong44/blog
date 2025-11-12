document.addEventListener("DOMContentLoaded", function () {
  // DOM SELECTOR
  const bulkForm = document.querySelector('form[data-bulk-form]');
  if(!bulkForm) return;

  const selectAllCheckbox = document.getElementById('select-all');
  const bulkSelect = document.querySelector('select[name="bulkAction"]');
  const bulkButton = bulkForm.querySelector('.actionButton');

  // CHECK ALL
  if (selectAllCheckbox) {
    selectAllCheckbox.addEventListener('click', (e) => {
      const checkboxes = document.querySelectorAll('.select-item');
      checkboxes.forEach((checkbox) => checkbox.checked = e.target.checked);
    });
  }

  // Hàm chuyển đổi giá trị bulk action thành route mong muốn
  function getBulkActionRoute(actionValue, basePath) {
    // Ví dụ: nếu chọn "active" hoặc "inactive", chuyển thành /admin/product/change-status/active
    if (actionValue === "active" || actionValue === "inactive") {
      return `${basePath}/change-status/${actionValue}`;
    }
    // Nếu là "reorder" hoặc "delete"
    return `${basePath}/${actionValue}`;
  }

  const defaultAction = bulkForm.getAttribute('action');
  const basePath = defaultAction.replace(/\/bulk-action$/, '');

  // Ban đầu, nếu không có giá trị thì disable nút Apply
  if (!bulkSelect.value) {
    bulkButton.disabled = true;
  }

  // Khi giá trị trong dropdown thay đổi
  bulkSelect.addEventListener("change", function () {
    const selectedValue = bulkSelect.value;
    if (selectedValue === "") {
      bulkButton.disabled = true;
      // Reset form action về mặc định nếu cần
      bulkForm.action = defaultAction;
    } else {
      bulkButton.disabled = false;
      // Cập nhật form action dựa trên giá trị đã chọn
      bulkForm.action = getBulkActionRoute(selectedValue, basePath);
    }
  });

  // Khi form được submit, kiểm tra xem có checkbox nào được chọn không
  bulkForm.addEventListener("submit", function (e) {
    const selectedItems = bulkForm.querySelectorAll("input[name='selectedItems[]']:checked");
    if (selectedItems.length === 0) {
      e.preventDefault();
      alert("Please choose at least one item");
      return false;
    }

    // DELETE ASK
    if(bulkSelect.value.toLowerCase() === "delete"){
      if (!confirm("Are you really sure you want to delete these items?")) {
        e.preventDefault();
        return false;
      }
    }
  });

});
