use crate::events::SortEvent;

pub fn sort(array: &mut [u32], events: &mut Vec<SortEvent>) {
    let n = array.len();
    if n <= 1 {
        return;
    }

    for i in (0..n / 2).rev() {
        heapify(array, n, i, events);
    }

    for i in (1..n).rev() {
        array.swap(0, i);
        events.push(SortEvent::Swap(0, i));
        events.push(SortEvent::Sorted(i));
        heapify(array, i, 0, events);
    }

    events.push(SortEvent::Sorted(0));
}

fn heapify(array: &mut [u32], heap_size: usize, root: usize, events: &mut Vec<SortEvent>) {
    let mut largest = root;
    let left = 2 * root + 1;
    let right = 2 * root + 2;

    if left < heap_size {
        events.push(SortEvent::Compare(left, largest));
        if array[left] > array[largest] {
            largest = left;
        }
    }

    if right < heap_size {
        events.push(SortEvent::Compare(right, largest));
        if array[right] > array[largest] {
            largest = right;
        }
    }

    if largest != root {
        array.swap(root, largest);
        events.push(SortEvent::Swap(root, largest));
        heapify(array, heap_size, largest, events);
    }
}
