document.getElementById('groupFilter').addEventListener('change', function() {
  const selectedGroup = this.value;
  const currentStatus = this.getAttribute('data-status');

  const searchParams = new URLSearchParams(window.location.search);
  if (selectedGroup) {
    searchParams.set('group', selectedGroup);
  } else {
    searchParams.delete('group');
  }

  window.location.href = `/admin/user/${currentStatus}?${searchParams.toString()}`;
});