package com.shario.common.base;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Generic base implementation for simple repository-backed lookups.
 */
public abstract class BaseServiceImpl<T, ID> implements BaseService<T, ID> {

    private final JpaRepository<T, ID> repository;

    protected BaseServiceImpl(JpaRepository<T, ID> repository) {
        this.repository = repository;
    }

    @Override
    public Optional<T> findById(ID id) {
        return repository.findById(id);
    }
}
